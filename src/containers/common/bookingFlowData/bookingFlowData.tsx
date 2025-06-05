import React, { Component } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';
import Cookies from 'js-cookie';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';
import embedScript from 'Components/common/embedScript';

import { RightArrowSvg } from 'Assets/svg/product';

import {
	doesCurrentTimeslotHaveLikelyToSellOutBooster,
	doesCurrentTimeslotHaveTicketsRemainingBooster,
	returnScarcityBoostersConfig,
} from 'Hooks/useScarcityBoosters';
import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	bookingFlowReplace,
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
import { sendCoralogixLog } from 'Utils/coralogix/log';
import {
	computeDaysTillExperience,
	computeDaysTillExperienceWithTime,
} from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import { isHopOnHopOffExperimentEligible } from 'Utils/hoponhopoffUtils';
import { write } from 'Utils/localStorageUtils';
import { log } from 'Utils/logUtils';
import { pollPaymentStatusService } from 'Utils/paymentServices';
import {
	confirmPayment,
	getGooglePayMerchantInfo,
	isPartOfPaymentRetryExperiment,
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
	getCitiesMap,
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
import {
	getApiBaseUrl,
	getLocationObjectFromRouter,
	getQueryFromURLByName,
	getRedirectResultFromUrl,
	getSecureIdFromUrl,
	getSourceFromUrl,
	removeMultiplePageQueries,
} from 'Utils/urlUtils';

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
	COOKIE,
	EXCLUDED_HOHO_CITIES_FROM_HOHO_SELECT_PAGE,
	FAIL_ITINERARY_API,
	FLEXIBLE_START_TIME,
	FPX_FAILURE_CASES,
	IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PLATFORM,
	POST_CHECKOUT_STAGES,
	QUERY_PARAM,
	THREE_DS_REDIRECT_TYPE,
	VERIFICATION_PAYMENT_API_FAILURE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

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
	citiesMap?: any;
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
	showHoHoExperimentV2?: boolean;
	isNewSelectPage?: boolean;
	paymentGatewayCredentials?: any;
	host?: string;
	shouldInvokePaymentRetry?: boolean;
	hsid?: string;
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
			location,
			userGeoLocation,
			citiesMap,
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

		this.handlePostRedirectionParams(location);
		onSetBookingLang({ id, lang });
		if (
			isPaymentGatewaySupported({
				supportedPaymentMethods,
				paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
			})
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

		if (product && pricing && citiesMap && !isCheckoutPage) {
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
			citiesMap,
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
			this.isGooglePayTestHost(host)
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

		if (product && pricing && citiesMap) {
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

	/**
	 * This is a potential fix proposed by Google Pay team to solve the ranking issue (PAY-48).
	 * To verify if the solution is working on prod or not, we are enabling these only for few MBs.
	 * @see https://headout.atlassian.net/browse/PAY-48
	 */
	isGooglePayTestHost = (currentHost: string): boolean => {
		const allowedHosts = [
			'book.lakegenevatickets.com',
			'book.tours-belfast.com',
			'book.malta-tours.com',
			'book.boston-ticket.com',
		];
		return allowedHosts.includes(currentHost);
	};

	sendAnalyticsEvents = (prevBooking: any) => {
		const {
			citiesMap,
			product,
			pricing,
			booking,
			domainConfig,
			getInventoryData,
			showHoHoExperimentV2,
			host,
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
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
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

			const isHopOnHopOff =
				product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF &&
				host?.includes('hop-on-hop-off') &&
				showHoHoExperimentV2 &&
				!EXCLUDED_HOHO_CITIES_FROM_HOHO_SELECT_PAGE.includes(
					product?.city?.code,
				);

			if (!isHopOnHopOff) {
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
						isDefaultTour || isDefaultVariant
							? 'Automatic'
							: 'User',
					[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
					[ANALYTICS_PROPERTIES.DISCOUNT]: !!discount,
				});
			}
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

	updateDocumentTitle = () => {
		const { product, host } = this.props;
		document.title = getProductPageTitle(product, host!) || document.title;
	};

	getMobileBookingFlowHeader = () => {
		const {
			product,
			pricing,
			booking,
			location,
			showHoHoExperimentV2,
			host,
		} = this.props as any;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);

		const isHopOnHopOff =
			isHopOnHopOffExperimentEligible(product, host) &&
			showHoHoExperimentV2;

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
			booking?.isSelectPageExperimentalFlow?.mweb ||
			isHopOnHopOff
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

	redirectToPaymentRetry = ({
		secureId,
		localizedErrorMessage,
	}: {
		secureId: any;
		localizedErrorMessage: any;
	}) => {
		const { lang, shouldInvokePaymentRetry, id } = this.props;
		const isMobile = !PlatformUtils.isDesktop();
		// track experiment
		if (isPartOfPaymentRetryExperiment(id)) {
			if (isMobile) {
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.PAYMENT_RETRY_EXPERIMENT_MWEB,
					this.props?.hsid,
				);
			} else {
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.PAYMENT_RETRY_EXPERIMENT_DWEB,
					this.props?.hsid,
				);
			}
		}

		if (shouldInvokePaymentRetry) {
			this.removeRedirectQueryParams();
			Cookies.set(COOKIE.RETRY_PAYMENT, secureId);
			Cookies.set(
				COOKIE.RETRY_PAYMENT_FAILURE_URL,
				window?.location.href,
			);
			if (localizedErrorMessage) {
				Cookies.set(
					COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE,
					localizedErrorMessage,
				);
			} else {
				Cookies.remove(COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE);
			}

			return bookingFlowReplace({
				lang,
				stage: BOOKING_FLOW_STAGE.RETRY_PAYMENT,
				key: secureId,
			});
		}
	};

	handlePostRedirectionParams = async (location: any) => {
		const { id, lang, onPaymentError } = this.props;
		const secureId = getSecureIdFromUrl(location);
		const redirectResult = getRedirectResultFromUrl(location);
		const redirectType = getQueryFromURLByName(
			location,
			QUERY_PARAM.REDIRECT,
		);
		const resultCode = getQueryFromURLByName(
			location,
			QUERY_PARAM.RESULT_CODE,
		);
		const ckoSessionId = getQueryFromURLByName(
			location,
			QUERY_PARAM.CKO_SESSION_ID,
		);
		const localizedErrorMessage = getQueryFromURLByName(
			location,
			QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
		);

		let skipRedirectToPaymentFailure = false;

		const verificationHandler = async () => {
			const url = `${getApiBaseUrl()}/api/v1/itineraries/${secureId}/verify-payment?redirectResult=${redirectResult}`;
			try {
				const response = await fetch(url);

				if (response.ok) {
					const result = await response.json();
					const wasAuthSuccessful = !!result;

					if (wasAuthSuccessful) {
						// Redirect to the confirmation page
						await bookingFlowReplace({
							id,
							lang,
							stage: BOOKING_FLOW_STAGE.CONFIRMATION,
							key: secureId,
							trackConversion: true,
						});
						return true;
					}
				}
			} catch (error: unknown) {
				log('Error occurred while verifying payment.', error);

				const errorDetails = {
					url: url,
					...(error instanceof TypeError
						? { type: 'Network error', message: error?.message }
						: error ?? {}),
				};

				sendCoralogixLog({
					title: VERIFICATION_PAYMENT_API_FAILURE,
					severity: LOG_LEVELS.ERROR as any,
					id: String(id),
					methodName: 'verificationHandler',
					category: LOG_CATEGORIES.API_ERROR,
					metaData: errorDetails,
				});
			}

			return false;
		};

		const pollPaymentVerification = async () => {
			const maxPollingAttempts = 15; // Number of polling attempts
			const pollingInterval = 3000; // Poll every 3 seconds
			let pollingCount = 0;
			let stageChanged = false;

			const poll = async () => {
				stageChanged = await verificationHandler();
				pollingCount++;

				if (!stageChanged) {
					if (pollingCount < maxPollingAttempts) {
						setTimeout(poll, pollingInterval);
					} else {
						await this.forceFailPayment(secureId, redirectResult);
					}
				}
			};

			await poll();
		};

		const pollPaymentVerificationAffirm = async () => {
			const verificationSuccessful = await verificationHandler();

			// if verification fails, we want to poll payment-status API
			if (!verificationSuccessful) {
				await pollPaymentStatusService({
					secureId: secureId as string,
					failPaymentStatusCb: async () => {
						await this.forceFailPayment(secureId, redirectResult);
					},
					successPaymentStatusCb: async () => {
						await bookingFlowReplace({
							id,
							lang,
							stage: BOOKING_FLOW_STAGE.CONFIRMATION,
							key: secureId,
							trackConversion: true,
						});
					},
				});
			}
		};

		if (secureId && redirectResult) {
			if (redirectType === PAYMENT_METHOD.FPX_ONLINE_BANKING) {
				// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
				if (!FPX_FAILURE_CASES.includes(resultCode)) {
					await pollPaymentVerification();
				} else {
					await this.forceFailPayment(secureId, redirectResult);
				}
			} else if (redirectType === PAYMENT_METHOD.AFFIRM) {
				await pollPaymentVerificationAffirm();
			} else {
				skipRedirectToPaymentFailure = await verificationHandler();
			}
		}

		if (
			redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
			redirectType === PAYMENT_METHOD.IDEAL ||
			redirectType === PAYMENT_METHOD.GOOGLE_PAY
		) {
			if (secureId && ckoSessionId) {
				const status = 'fail';
				await confirmPayment({
					secureId,
					sessionId: ckoSessionId,
					status,
				});
			}

			const showLocalizedMessage =
				(redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
					redirectType === PAYMENT_METHOD.GOOGLE_PAY) &&
				localizedErrorMessage
					? localizedErrorMessage
					: undefined;

			sendCoralogixLog({
				title: IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE,
				severity: LOG_LEVELS.INFO as any,
				id: String(id),
				metaData: {
					message: strings.THREE_DS_FAILURE,
					code: 8000,
					redirectType,
				},
				methodName: 'handlePostRedirectionParams',
			});

			if (!skipRedirectToPaymentFailure) {
				this.redirectToPaymentRetry({
					secureId,
					localizedErrorMessage,
				});
			}

			onPaymentError({
				id,
				error: {
					message: showLocalizedMessage ?? strings.THREE_DS_FAILURE,
					code: 8000,
				},
			});
		}

		/**
		 *  @TODO:- Review the conditions here in this IF block to see if we can remove these conditions
		 */
		if (
			redirectType !== PAYMENT_METHOD.FPX_ONLINE_BANKING &&
			redirectType !== PAYMENT_METHOD.AFFIRM &&
			(redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
				redirectType === PAYMENT_METHOD.GOOGLE_PAY ||
				ckoSessionId ||
				redirectResult)
		) {
			this.removeRedirectQueryParams();
		}
	};

	forceFailPayment = async (secureId: any, redirectResult: any) => {
		const { id, onPaymentError } = this.props;
		const url = `${getApiBaseUrl()}/api/v1/itineraries/${secureId}/fail-itinerary?redirectResult=${redirectResult}`;
		try {
			const requestData = getPostRequest();
			await fetch(url, requestData).finally(() => {
				const localizedErrorMessage = getQueryFromURLByName(
					location,
					QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
				);

				this.redirectToPaymentRetry({
					secureId,
					localizedErrorMessage,
				});
				onPaymentError({
					id,
					error: {
						message: strings.FAILED_PAYMENT_RETRY,
						code: 8000,
					},
				});
				sendCoralogixLog({
					title: FAIL_ITINERARY_API.USER_MESSAGE,
					severity: LOG_LEVELS.INFO as any,
					id: String(id),
					metaData: {
						message: strings.FAILED_PAYMENT_RETRY,
					},
					methodName: 'forceFailPayment',
				});
			});
		} catch (error: unknown) {
			log('Error occurred while forcing payment failure.', error);

			const errorDetails = {
				url: url,
				...(error instanceof TypeError
					? { type: 'Network error', message: error?.message }
					: error ?? {}),
			};

			sendCoralogixLog({
				title: FAIL_ITINERARY_API.API_FAILURE,
				severity: LOG_LEVELS.ERROR as any,
				id: String(id),
				methodName: 'forceFailPayment',
				category: LOG_CATEGORIES.API_ERROR,
				metaData: errorDetails,
			});
		}
		this.removeRedirectQueryParams();
	};

	removeRedirectQueryParams = () => {
		removeMultiplePageQueries([
			QUERY_PARAM.REDIRECT,
			QUERY_PARAM.SECURE_ID,
			QUERY_PARAM.CKO_SESSION_ID,
			QUERY_PARAM.REDIRECT_RESULT,
			QUERY_PARAM.RESULT_CODE,
			QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
		]);
	};

	render() {
		const { children } = this.props;
		const { hasDataLoaded } = this.state;
		const isDesktop = PlatformUtils.isDesktop();

		if (!hasDataLoaded) return <BrandLoader isLoading />;

		return (
			<BrandLoader isLoading={!hasDataLoaded} showClosing>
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
	const currentCityCode = state?.city?.currentCityCode;
	const citiesMap = getCitiesMap(state);
	const userGeoLocation = getUserGeoLocation(state);
	const currencyCode =
		getCurrentCurrency(state) ||
		state?.city?.citiesMap?.[currentCityCode]?.country?.currency?.code;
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
	const shouldInvokePaymentRetry = shouldAllowPaymentRetry(state, id);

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
		citiesMap,
		currentCityCode,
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

export default withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(BookingFlowData)),
);
