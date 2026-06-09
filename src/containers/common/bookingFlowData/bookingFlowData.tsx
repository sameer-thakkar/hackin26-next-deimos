import React, { Component, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode as getZCityByCode,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';
import embedScript from 'Components/common/embedScript';

import { RightArrowSvg } from 'Assets/svg/product';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	doesCurrentTimeslotHaveLikelyToSellOutBooster,
	doesCurrentTimeslotHaveTicketsRemainingBooster,
	returnScarcityBoostersConfig,
} from 'Hooks/useScarcityBoosters';
import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getAvailableToursCount,
	getCurrentBookingStage,
	getSelectedInventoryDiscount,
	getUpdatedPaxDetails,
	hasValidPax,
	isExternalSeatmapProduct,
	loadCheckoutLibrary,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { isCalendarDataAvailable } from 'Utils/calendarUtils';
import {
	computeDaysTillExperience,
	computeDaysTillExperienceWithTime,
} from 'Utils/dateUtils';
import { isHeadoutHost } from 'Utils/hostUtils';
import { write } from 'Utils/localStorageUtils';
import {
	handlePostRedirectionParams as handlePostRedirectionParamsService,
	isGooglePayTestHost,
	removeRedirectQueryParams as removeRedirectQueryParamsService,
} from 'Utils/paymentServices';
import {
	getGooglePayMerchantInfo,
	isPaymentGatewaySupported,
	shouldAllowPaymentRetry,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getProductPageTitle,
	getTourCityCode,
	hasComboVariants,
} from 'Utils/productUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentCurrency,
	getDomainConfig,
	getHost,
	getPaymentGatewayCredentials,
	getPricing,
	getProduct,
	getSandboxID,
	getSupportedPaymentMethods,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter, getSourceFromUrl } from 'Utils/urlUtils';
import { loadMessages } from 'I18n/loadMessages';

import { fetchCalendarInventories } from 'Thunks/calendar';
import type { TFetchavedCardsProps } from 'Thunks/paymentGateway';
import { fetchPaymentGateway, fetchSavedCards } from 'Thunks/paymentGateway';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { setBookingLang, setPaymentError } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_CHECKOUT_STAGES,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	PAYMENT_GATEWAY_TYPE,
	PLATFORM,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';

import 'Utils/gen';

const BookingFlowHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: "bookingFlowHeader" */
			'Components/mobile/bookingFlowHeader'
		),
);
const CustomHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: "customHeader" */
			'Components/mobile/customHeader'
		),
);

type BookingFlowDataProps = {
	id?: string;
	lang?: string;
	pricing?: any;
	location?: any;
	booking?: any;
	params?: any;
	product?: any;
	cities?: any;
	currentCity?: any;
	onMountBookingFlow?: (...args: any[]) => any;
	onFetchCalendarInventories?: (...args: any[]) => any;
	onFetchProduct?: (...args: any[]) => any;
	onFetchPaymentGateway?: (...args: any[]) => any;
	onFetchCities?: (...args: any[]) => any;
	supportedPaymentMethods?: any;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	onTourChange?: (...args: any[]) => any;
	helmetFunctions?: any;
	variantId?: string;
	domainConfig?: any;
	userGeoLocation?: any;
	cookies?: any;
	onPaymentError: (...args: any[]) => any;
	showByHO: boolean;
	calculatedLocationFromQuery: {
		calculatedRoute: string;
		calculatedHref: string;
		calculatedPagesRoute: string;
	};
	children: React.ReactNode;
	paymentGatewayCredentials?: any;
	host?: string;
	shouldInvokePaymentRetry?: boolean;
	user?: any;
	onFetchSavedCards?: (args: TFetchavedCardsProps) => any;
	router: any;
};

type BookingFlowDataState = {
	hasDataLoaded: boolean;
	initializedCheckoutLibrary: boolean;
	hasMadeSecondPaymentGatewayCall: boolean;
};

class BookingFlowData extends Component<
	BookingFlowDataProps,
	BookingFlowDataState
> {
	state = {
		hasDataLoaded: !!this.props.pricing && !!this.props.product,
		initializedCheckoutLibrary: false,
		hasMadeSecondPaymentGatewayCall: false,
	};

	componentDidMount() {
		const {
			id,
			lang,
			pricing,
			product,
			supportedPaymentMethods,
			onFetchCalendarInventories,
			// @ts-expect-error TS(2339): Property 'requestUserGeoLocation' does not exist o... Remove this comment to see the full error message
			requestUserGeoLocation,
			// @ts-expect-error TS(2339): Property 'onSetBookingLang' does not exist on type... Remove this comment to see the full error message
			onSetBookingLang,
			// @ts-expect-error TS(2339): Property 'hasCalendarData' does not exist on type ... Remove this comment to see the full error message
			hasCalendarData,
			userGeoLocation,
			cities,
			router,
		} = this.props;
		if (!(window as any).google?.payments) {
			embedScript({
				id: 'google-pay-script',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://pay.google.com/gp/p/js/pay.js',
				isServer: typeof window === 'undefined',
			});
		}
		window.scrollTo(0, 0);
		this.updateDocumentTitle();

		this.handlePostRedirectionParams();
		onSetBookingLang({ id, lang });
		if (
			isPaymentGatewaySupported({
				supportedPaymentMethods,
				paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
			}) ||
			product?.bnpl?.eligible
		) {
			loadCheckoutLibrary();
		}

		const { userCountryCode } = userGeoLocation;
		if (pricing && product) {
			this.setState(
				{
					hasDataLoaded: true,
				},
				async () => {
					if (!userCountryCode) await requestUserGeoLocation();
					this.postProductFetch();
					this.hydrateBookingStore();
				},
			);
		}

		const isCheckoutPage = router.asPath.includes('checkout');

		if (product && pricing && cities && !isCheckoutPage) {
			this.sendAnalyticsEvents(null);
		}

		const isPrivateAirportTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

		if (!hasCalendarData && !isPrivateAirportTransferFlow) {
			// combos
			if (hasComboVariants(product) && pricing) {
				const { tourIds } = pricing;
				tourIds.forEach(
					(
						tourId: any, // @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					) => onFetchCalendarInventories({ id, tourId }),
				);
			} else {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onFetchCalendarInventories({ id });
			}
		}
	}

	componentDidUpdate(prevProps: BookingFlowDataProps) {
		const {
			product,
			pricing,
			cities,
			supportedPaymentMethods,
			// @ts-expect-error TS(2339): Property 'requestUserGeoLocation' does not exist o... Remove this comment to see the full error message
			requestUserGeoLocation,
			userGeoLocation,
			paymentGatewayCredentials,
			host,
			user,
			lang,
			onFetchSavedCards,
		} = this.props;

		const {
			hasDataLoaded,
			initializedCheckoutLibrary,
			hasMadeSecondPaymentGatewayCall,
		} = this.state;
		const { userCountryCode } = userGeoLocation;

		// Call postProductFetch when data is initially loaded
		if (prevProps.pricing !== pricing) {
			if (pricing && product && !hasDataLoaded) {
				this.setState(
					{
						hasDataLoaded: true,
					},
					async () => {
						if (!userCountryCode) await requestUserGeoLocation();
						this.postProductFetch();
						this.hydrateBookingStore();
					},
				);
			}
		}

		// Fetch saved cards when user data becomes available
		if (!prevProps.user && user) {
			onFetchSavedCards?.({ lang, skipApiCall: !user });
		}

		// Solution for Google Pay ranking fix (https://headout.atlassian.net/browse/PAY-48)
		// Make a second payment gateway call when all dependencies are available
		// This ensures we include complete merchant info as suggested by Google Pay team
		if (
			!hasMadeSecondPaymentGatewayCall &&
			supportedPaymentMethods &&
			paymentGatewayCredentials &&
			host &&
			isGooglePayTestHost(host)
		) {
			this.setState(
				{
					hasMadeSecondPaymentGatewayCall: true,
				},
				async () => {
					this.postProductFetch();
				},
			);
		}

		if (product && pricing && cities) {
			this.sendAnalyticsEvents(prevProps.booking);
		}

		if (
			isPaymentGatewaySupported({
				supportedPaymentMethods,
				paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
			}) &&
			!initializedCheckoutLibrary
		) {
			this.setState(
				{ initializedCheckoutLibrary: true },
				loadCheckoutLibrary,
			);
		}
	}

	sendAnalyticsEvents = (prevBooking: any) => {
		const {
			cities,
			product,
			pricing,
			booking,
			domainConfig,
			getInventoryData,
		} = this.props as any;
		const {
			id,
			selectedDate: date,
			selectedTime: time,
			selectedVariantId: variantId,
			selectedTourId: tourId,
			isDefaultTime,
			isDefaultDate,
			isDefaultTour,
			isDefaultVariant,
			selectionMap,
			groupSize,
		} = booking;

		if (!pricing) return;

		const {
			selectedDate: prevDate,
			selectedTime: prevTime,
			selectedVariantId: prevVariantId,
			selectedTourId: prevTourId,
			selectionMap: prevSelectionMap,
			groupSize: prevGroupSize,
		} = prevBooking ?? {};
		const { variants } = product;
		const variant = variants.filter(
			(variant: any) => String(variant.id) === String(variantId),
		)?.[0];
		const isBroadway = isReservationFlow(product);
		const flowType = getAnalyticsFlowType(product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const isCombo = flowType === ANALYTICS_FLOW_TYPE.COMBO;
		const tourCityCode = getTourCityCode(product);
		const timeZone =
			(tourCityCode
				? getZCityByCode(cities, tourCityCode)?.timeZone
				: undefined) || 'UTC';
		if (!isCombo && date && date !== prevDate) {
			const inventoryData = getInventoryData(tourId);
			const { listingPrice, retailPrice } =
				inventoryData?.inventoryMap?.[date] ?? {};
			const hasDiscount =
				listingPrice && retailPrice && retailPrice > listingPrice;

			const availableToursCount =
				flowType === ANALYTICS_FLOW_TYPE.MULTI_TOUR ||
				flowType === ANALYTICS_FLOW_TYPE.SINGLE_TOUR
					? getAvailableToursCount(inventoryData, date)
					: null;

			const {
				showDateLevelLikelyToSellOutBooster,
				toursWithTopLevelLikelyToSellOut,
				toursWithTopLevelXTicketsLeft,
			} = returnScarcityBoostersConfig({ pricing, selectedDate: date });

			let scarcityBoostersProperties: Record<string, any> = {};

			if (
				showDateLevelLikelyToSellOutBooster ||
				toursWithTopLevelLikelyToSellOut.length > 0
			) {
				scarcityBoostersProperties = {
					[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TOURS]:
						toursWithTopLevelLikelyToSellOut.join(', '),
					[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
						showDateLevelLikelyToSellOutBooster
							? 'Global Booster'
							: 'Variant Booster',
				};
			}

			if (Object.keys(toursWithTopLevelXTicketsLeft ?? {}).length > 0) {
				scarcityBoostersProperties = {
					...scarcityBoostersProperties,
					[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TOURS]:
						Object.keys(toursWithTopLevelXTicketsLeft ?? {}).join(
							', ',
						),
					[ANALYTICS_PROPERTIES.TICKETS_LEFT]: Object.values(
						toursWithTopLevelXTicketsLeft ?? {},
					).join(', '),
					[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER]:
						toursWithTopLevelXTicketsLeft,
				};
			}
			trackDateSelected({
				tgid: id,
				isDefaultDate,
				flowType,
				leadingDays: computeDaysTillExperience(date, timeZone),
				date,
				tourId,
				hasDiscount,
				availableToursCount,
				...scarcityBoostersProperties,
			});
		}
		if (time && time !== FLEXIBLE_START_TIME && time !== prevTime) {
			const discount = getSelectedInventoryDiscount({
				pricing,
				tourId,
				date,
			});
			if (booking?.isExperimentalFlow) {
				trackEvent({
					eventName: isDefaultTime
						? 'Experience Time Auto Selected'
						: 'Experience Time Selected',
					[ANALYTICS_PROPERTIES.EXPERIENCE_TIME]: time,
					'Lead Time Days': computeDaysTillExperienceWithTime({
						experienceDate: date,
						experienceTime: time,
						timeZone,
					}),
					[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isDefaultTime
						? 'Automatic'
						: 'User',
				});
			} else {
				const {
					showDateLevelLikelyToSellOutBooster,
					toursWithTopLevelXTicketsLeft,
				} = returnScarcityBoostersConfig({
					pricing,
					selectedDate: date,
				});
				const currentTimeslotHasLikelyToSellOutBooster =
					doesCurrentTimeslotHaveLikelyToSellOutBooster({
						pricing,
						selectedDate: date,
						selectedTourId: tourId,
						selectedTime: time,
					});

				const { shouldShowTicketsRemainingBooster, remaining } =
					doesCurrentTimeslotHaveTicketsRemainingBooster({
						pricing,
						selectedDate: date,
						selectedTourId: tourId,
						selectedTime: time,
					});

				let scarcityBoostersProperties: Record<string, string> = {};

				if (
					showDateLevelLikelyToSellOutBooster ||
					currentTimeslotHasLikelyToSellOutBooster
				) {
					scarcityBoostersProperties = {
						[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
							showDateLevelLikelyToSellOutBooster
								? 'Global Booster'
								: 'Time Booster',
					};
				}

				if (
					Object.keys(toursWithTopLevelXTicketsLeft ?? {}).length >
						0 ||
					shouldShowTicketsRemainingBooster
				) {
					scarcityBoostersProperties = {
						...scarcityBoostersProperties,
						[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TYPE]:
							shouldShowTicketsRemainingBooster
								? 'Time Booster'
								: 'Global Booster',
						[ANALYTICS_PROPERTIES.TICKETS_LEFT]: remaining,
					};
				}

				trackEvent({
					eventName: 'Experience Time Selected',
					[ANALYTICS_PROPERTIES.TGID]: Number(id),
					[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
					[ANALYTICS_PROPERTIES.EXPERIENCE_TIME]: time,
					[ANALYTICS_PROPERTIES.DISCOUNT]: !!discount,
					[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isDefaultTime
						? 'Automatic'
						: 'User',
					leadingDays: computeDaysTillExperienceWithTime({
						experienceDate: date,
						experienceTime: time,
						timeZone,
					}),
					[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
					...scarcityBoostersProperties,
				});
			}
		}
		if (
			(tourId && tourId !== prevTourId) ||
			(variantId && variantId !== prevVariantId)
		) {
			const discount = getSelectedInventoryDiscount({
				pricing,
				tourId,
				date,
			});
			const priceProfile = getPriceProfile(pricing, booking);

			const selectedInventory = getSelectedInventory(pricing, booking);
			const { listingPrice: price } = priceProfile?.persons?.filter(
				(person: any) => person.type === 'GENERAL',
			)[0] ?? { listingPrice: null };

			trackEvent({
				eventName: isBroadway
					? 'Seatmap Section Selected'
					: 'Experience Tour Selected',
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.TID]: Number(tourId),
				[ANALYTICS_PROPERTIES.VID]: Number(variantId),
				'Seat Section': isBroadway ? variant?.name : undefined,
				'Section Price': isBroadway ? price : undefined,
				'Seats Left': isBroadway
					? selectedInventory.paxAvailability[0].remaining
					: undefined,
				'Other Info': isBroadway ? null : undefined,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]:
					isDefaultTour || isDefaultVariant ? 'Automatic' : 'User',
				[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				[ANALYTICS_PROPERTIES.DISCOUNT]: !!discount,
			});
		}
		if (
			prevSelectionMap &&
			hasValidPax({ selectionMap, groupSize }) &&
			(selectionMap !== prevSelectionMap || groupSize !== prevGroupSize)
		) {
			const { updatedPaxType, updatePaxCount } = getUpdatedPaxDetails(
				selectionMap,
				prevSelectionMap,
			);

			if (!updatePaxCount) return;

			const currentTimeslotHasLikelyToSellOutBooster =
				doesCurrentTimeslotHaveLikelyToSellOutBooster({
					pricing,
					selectedDate: date,
					selectedTourId: tourId,
					selectedTime: time,
				});

			const { shouldShowTicketsRemainingBooster, remaining } =
				doesCurrentTimeslotHaveTicketsRemainingBooster({
					pricing,
					selectedDate: date,
					selectedTourId: tourId,
					selectedTime: time,
				});
			const inventory = getSelectedInventory(pricing, booking);
			const scarcityBoostersProperties: Record<string, string | number> =
				{};
			if (currentTimeslotHasLikelyToSellOutBooster) {
				scarcityBoostersProperties[
					ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE
				] = 'Global Booster';
			}
			if (shouldShowTicketsRemainingBooster) {
				scarcityBoostersProperties[ANALYTICS_PROPERTIES.TICKETS_LEFT] =
					remaining;
				scarcityBoostersProperties[
					ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TYPE
				] =
					inventory?.paxAvailability?.length <= 1
						? 'Global Booster'
						: 'Pax Booster';
			}

			trackEvent({
				eventName: 'Experience Pax Updated',
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.IS_GROUP]: !!groupSize,
				[ANALYTICS_PROPERTIES.PAX_TYPE]: updatedPaxType,
				[ANALYTICS_PROPERTIES.PAX_COUNT]: updatePaxCount,
				...scarcityBoostersProperties,
			});
		}
	};

	updateDocumentTitle = async () => {
		const { product, lang } = this.props as any;
		const messages = await loadMessages({ lang });
		document.title =
			getProductPageTitle(product, undefined, lang, messages) ||
			document.title;
	};

	getMobileBookingFlowHeader = () => {
		const { product, pricing, booking, location, host } = this.props as any;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);

		const showDateTime =
			isExternalSeatmapProduct(product) ||
			(product?.flowType === BOOKING_FLOW_TYPE.SEATMAP &&
				(stage === BOOKING_FLOW_STAGE.SEATMAP_VARIANT ||
					stage === BOOKING_FLOW_STAGE.SEATMAP_SELECT));

		const shouldHideHeader = [
			...POST_CHECKOUT_STAGES,
			...BOOKING_FLOW_CHECKOUT_STAGES,
		];

		if (
			!pricing ||
			!stage ||
			shouldHideHeader.includes(stage) ||
			(booking?.isSelectPageExperimentalFlow?.mweb &&
				!isHeadoutHost(host))
		) {
			return null;
		}

		return (
			<CustomHeader
				onSVGClick={() => Router.back()}
				className={`booking-flow-header ${
					stage === BOOKING_FLOW_STAGE.SVG_VARIANT ? 'fixed' : ''
				}`}
				icon={<RightArrowSvg />}
				showDateTime={showDateTime}
				isExperimentalFlow={booking?.isExperimentalFlow}
			>
				<BookingFlowHeader
					// @ts-expect-error TS(2769): No overload matches this call.
					title={headerTitle}
					stage={stage}
					booking={booking}
					host={host}
					product={product}
					showDateTime={showDateTime}
					isExperimentalSelectPage={booking?.isExperimentalFlow}
				/>
			</CustomHeader>
		);
	};

	postProductFetch = async () => {
		const {
			id,
			lang,
			product,
			onFetchPaymentGateway,
			onFetchSavedCards,
			userGeoLocation,
			cookies,
			supportedPaymentMethods,
			paymentGatewayCredentials,
			host,
			user,
		} = this.props;
		const { userCountryCode } = userGeoLocation;
		const { hasMadeSecondPaymentGatewayCall } = this.state;

		// Get Google Pay merchant info if available
		const merchantInfo = hasMadeSecondPaymentGatewayCall
			? getGooglePayMerchantInfo({
					supportedPaymentMethods,
					paymentGatewayCredentials,
					host,
			  })
			: null;

		// Make a single call with all available information
		// Calling both APIs in parallel i.e., '/api/v3/payment-gateway/' and '/api/v1/payment/saved-cards'
		await Promise.all([
			onFetchPaymentGateway?.({
				ids: [id],
				lang,
				tourCity: getTourCityCode(product),
				userCountryCode,
				cookies,
				...(merchantInfo && { merchantInfo }),
			}),
			onFetchSavedCards?.({ lang, skipApiCall: !user }),
		]);
	};

	hydrateBookingStore = () => {
		const { location } = this.props;
		const source = getSourceFromUrl(location);
		write(
			PLATFORM.QUERY,
			PlatformUtils.isApps(source) ? PLATFORM.APPS : PLATFORM.WEB,
		);
	};

	handlePostRedirectionParams = async () => {
		const { id, lang, onPaymentError, shouldInvokePaymentRetry } =
			this.props;
		await handlePostRedirectionParamsService({
			id,
			lang,
			onPaymentError,
			shouldInvokePaymentRetry: !!shouldInvokePaymentRetry,
		});
	};

	removeRedirectQueryParams = () => {
		removeRedirectQueryParamsService();
	};

	render() {
		const { children } = this.props;
		const { hasDataLoaded } = this.state;
		const isDesktop = PlatformUtils.isDesktop();

		if (!hasDataLoaded) return <BrandLoader isLoading />;

		return (
			<BrandLoader isLoading={!hasDataLoaded}>
				<div className={isDesktop ? '' : 'booking-flow-entry-wrapper'}>
					{!isDesktop && this.getMobileBookingFlowHeader()}
					{children}
				</div>
			</BrandLoader>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { query: params, pathname, asPath } = ownProps.router;
	const { id, lang } = params;
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const supportedPaymentMethods = getSupportedPaymentMethods(state);
	const paymentGatewayCredentials = getPaymentGatewayCredentials(state);
	const currentCity = getZCurrentCity(ownProps?.zState);
	const cities = getZCitiesMap(ownProps?.zState);
	const userGeoLocation = getUserGeoLocation(state);
	const currencyCode =
		getCurrentCurrency(state) || currentCity?.country?.currency?.code;
	const domainConfig = getDomainConfig(state);
	const flowType = getAnalyticsFlowType(product);
	const isCombo = flowType === ANALYTICS_FLOW_TYPE.COMBO;
	const host = getHost(state);
	const user = getUser(state);

	let hasCalendarData = false;
	if (pricing) {
		const { tourIds = [] } = pricing;
		hasCalendarData = isCalendarDataAvailable({
			state,
			id,
			tourIds: isCombo ? tourIds : [],
		});
	}
	const getInventoryData = (tourId: any) =>
		getCalendarInventories(state, id, tourId);

	const hsid = getSandboxID(state);
	const shouldInvokePaymentRetry = shouldAllowPaymentRetry(product?.flowType);

	return {
		id,
		lang,
		params,
		location,
		pricing,
		product,
		supportedPaymentMethods,
		currencyCode,
		booking,
		cities,
		currentCity,
		userGeoLocation,
		domainConfig,
		hasCalendarData,
		hsid,
		getInventoryData,
		host,
		paymentGatewayCredentials,
		shouldInvokePaymentRetry,
		user,
	};
};

const mapDispatchToProps = {
	onFetchCalendarInventories: fetchCalendarInventories,
	onFetchPaymentGateway: fetchPaymentGateway,
	onFetchSavedCards: fetchSavedCards,
	requestUserGeoLocation: fetchUserGeoLocation,
	onSetBookingLang: setBookingLang,
	onPaymentError: setPaymentError,
};

const selectBookingFlowDataZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedBookingFlowData = (ownProps: any) => {
	const zState = useZStore(selectBookingFlowDataZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return <BookingFlowData {...ownProps} {...stateProps} {...dispatchProps} />;
};

export default withCookies(withRouter(ConnectedBookingFlowData));
