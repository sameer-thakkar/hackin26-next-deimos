import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import embedScript from 'Components/common/embedScript';
import PageLoader from 'Components/common/pageLoader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';

import { RightArrowSvg } from 'Assets/svg/product';

import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getCurrentBookingStage,
	getSelectedInventoryDiscount,
	getUpdatedPaxDetails,
	hasValidPax,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { isCalendarDataAvailable } from 'Utils/calendarUtils';
import {
	computeDaysTillExperience,
	computeDaysTillExperienceWithTime,
} from 'Utils/dateUtils';
import { write } from 'Utils/localStorageUtils';
import { loadPaymentGateway } from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getProductPageTitle,
	getTourCityCode,
	getTourCountryCode,
	hasComboVariants,
} from 'Utils/productUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getCurrentCurrency,
	getDomainConfig,
	getPaymentGatewayKey,
	getPaymentGatewayType,
	getPricing,
	getProduct,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter, getSourceFromUrl } from 'Utils/urlUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import { fetchPaymentGateway } from 'Thunks/paymentGateway';
import { fetchProduct } from 'Thunks/product';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import {
	setBookingDate,
	setBookingLang,
	setBookingTime,
	setBookingTourId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	PLATFORM,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';

import 'Utils/gen';

type BookingFlowDataProps = {
	id?: string;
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
	paymentGatewayType?: string;
	paymentGatewayKey?: string;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	onTourChange?: (...args: any[]) => any;
	helmetFunctions?: any;
	variantId?: string;
	domainConfig?: any;
};

type BookingFlowDataState = any;

class BookingFlowData extends React.Component<
	BookingFlowDataProps,
	BookingFlowDataState
> {
	state = {
		isDataLoaded: typeof window === 'undefined',
	};

	componentDidMount() {
		const {
			id,
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<B... Remove this comment to see the full error message
			lang,
			pricing,
			product,
			paymentGatewayType,
			paymentGatewayKey,
			onFetchCalendarInventories,
			// @ts-expect-error TS(2339): Property 'requestUserGeoLocation' does not exist o... Remove this comment to see the full error message
			requestUserGeoLocation,
			// @ts-expect-error TS(2339): Property 'onSetBookingLang' does not exist on type... Remove this comment to see the full error message
			onSetBookingLang,
			// @ts-expect-error TS(2339): Property 'hasCalendarData' does not exist on type ... Remove this comment to see the full error message
			hasCalendarData,
		} = this.props;
		if (!(window as any).google?.payments) {
			embedScript({
				id: 'google-pay-script',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://pay.google.com/gp/p/js/pay.js',
				isServer: typeof window === 'undefined',
				callback: this.postProductFetch,
			});
		}
		window.scrollTo(0, 0);
		this.updateDocumentTitle();
		requestUserGeoLocation();
		onSetBookingLang(id, lang);
		if (paymentGatewayType) {
			loadPaymentGateway(
				paymentGatewayType,
				paymentGatewayKey,
				this.onPaymentGatewayLoaded,
			);
		}
		if (pricing && product) {
			this.setState(
				{
					isDataLoaded: true,
				},
				() => {
					this.postProductFetch();
					this.hydrateBookingStore();
				},
			);
		}
		if (!hasCalendarData) {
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
			paymentGatewayType,
			paymentGatewayKey,
			product,
			pricing,
			citiesMap,
		} = this.props;
		const { isDataLoaded } = this.state;
		if (prevProps.pricing !== pricing) {
			if (pricing && product && !isDataLoaded) {
				this.setState(
					{
						isDataLoaded: true,
					},
					() => {
						this.postProductFetch();
						this.hydrateBookingStore();
					},
				);
			}
		}
		if (product && pricing && citiesMap) {
			this.sendAnalyticsEvents(prevProps.booking);
		}
		if (!prevProps.paymentGatewayType && paymentGatewayType) {
			loadPaymentGateway(
				paymentGatewayType,
				paymentGatewayKey,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	sendAnalyticsEvents = (prevBooking: any) => {
		const {
			citiesMap,
			product,
			pricing,
			booking,
			domainConfig,
			// @ts-expect-error TS(2339): Property 'getInventoryData' does not exist on type... Remove this comment to see the full error message
			getInventoryData,
		} = this.props;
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
		} = prevBooking;
		const { variants } = product;
		const variant = variants.filter(
			(variant: any) => String(variant.id) === String(variantId),
		)?.[0];
		const isBroadway = isReservationFlow(product);
		const flowType = getAnalyticsFlowType(pricing, product);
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

			// @ts-expect-error TS(2345): Argument of type '{ tgid: any; isDefaultDate: any;... Remove this comment to see the full error message
			trackDateSelected({
				tgid: id,
				isDefaultDate,
				flowType,
				leadingDays: computeDaysTillExperience(date, timeZone),
				date,
				tourId,
				hasDiscount,
			});
		}
		if (time && time !== FLEXIBLE_START_TIME && time !== prevTime) {
			const discount = getSelectedInventoryDiscount({
				pricing,
				tourId,
				date,
			});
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
			});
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
				'Seat Section': isBroadway ? variant?.[0]?.name : undefined,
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
			trackEvent({
				eventName: 'Experience Pax Updated',
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.IS_GROUP]: !!groupSize,
				[ANALYTICS_PROPERTIES.PAX_TYPE]: updatedPaxType,
				[ANALYTICS_PROPERTIES.PAX_COUNT]: updatePaxCount,
			});
		}
	};

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title = getProductPageTitle(product) || document.title;
	};

	onPaymentGatewayLoaded = () => {};

	getMobileBookingFlowHeader = () => {
		// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<B... Remove this comment to see the full error message
		const { product, pricing, booking, host, location } = this.props;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);
		if (!pricing || !stage || POST_CHECKOUT_STAGES.includes(stage))
			return null;
		return (
			<CustomHeader
				onSVGClick={() => Router.back()}
				className='booking-flow-header'
				// @ts-expect-error TS(2769): No overload matches this call.
				icon={<RightArrowSvg />}
			>
				<BookingFlowHeader
					// @ts-expect-error TS(2322): Type '{ title: any; stage: any; booking: any; host... Remove this comment to see the full error message
					title={headerTitle}
					stage={stage}
					booking={booking}
					host={host}
					product={product}
				/>
			</CustomHeader>
		);
	};

	postProductFetch = () => {
		// @ts-expect-error TS(2339): Property 'userGeoLocation' does not exist on type ... Remove this comment to see the full error message
		const { product, onFetchPaymentGateway, id, userGeoLocation } =
			this.props;
		const { userCountryCode } = userGeoLocation;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchPaymentGateway({
			country: getTourCountryCode(product),
			userCountryCode,
			id,
		});
	};

	hydrateBookingStore = () => {
		const { location } = this.props;
		const source = getSourceFromUrl(location);
		write(
			PLATFORM.QUERY,
			PlatformUtils.isApps(source) ? PLATFORM.APPS : PLATFORM.WEB,
		);
	};

	render() {
		const { isDataLoaded } = this.state;
		const { children } = this.props;
		if (!isDataLoaded) return <PageLoader />;
		return PlatformUtils.isDesktop() ? (
			<div>{children}</div>
		) : (
			<div className='booking-flow-entry-wrapper'>
				{this.getMobileBookingFlowHeader()}
				{children}
			</div>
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
	const paymentGatewayType = getPaymentGatewayType(state);
	const paymentGatewayKey = getPaymentGatewayKey(state);
	const currentCityCode = state?.city?.currentCityCode;
	const citiesMap = getCitiesMap(state);
	const userGeoLocation = getUserGeoLocation(state);
	const currencyCode =
		getCurrentCurrency(state) ||
		state?.city?.citiesMap?.[currentCityCode]?.country?.currency?.code;
	const domainConfig = getDomainConfig(state);
	let hasCalendarData = false;
	if (pricing) {
		const { tourIds = [] } = pricing;
		hasCalendarData = isCalendarDataAvailable({ state, id, tourIds });
	}
	const getInventoryData = (tourId: any) =>
		getCalendarInventories(state, id, tourId);

	return {
		id,
		lang,
		params,
		location,
		pricing,
		product,
		paymentGatewayType,
		paymentGatewayKey,
		currencyCode,
		booking,
		citiesMap,
		currentCityCode,
		userGeoLocation,
		domainConfig,
		hasCalendarData,
		getInventoryData,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	onFetchProduct(id: string) {
		dispatch(fetchProduct({ id, lang: ownProps.router.query.lang }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchCalendarInventories({ id, tourId }) {
		dispatch(fetchCalendarInventories({ id, tourId }));
	},
	// @ts-expect-error TS(7031): Binding element 'country' implicitly has an 'any' ... Remove this comment to see the full error message
	onFetchPaymentGateway({ country, userCountryCode, id }) {
		dispatch(
			fetchPaymentGateway({
				tourCountry: country,
				lang: ownProps.router.query.lang,
				cookies: ownProps.cookies,
				userCountryCode,
				id,
			}),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTimeChange({ id, time }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; time: any; }' is not ... Remove this comment to see the full error message
		dispatch(setBookingTime({ id, time }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTourChange({ id, tourId }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; tourId: number; }' is... Remove this comment to see the full error message
		dispatch(setBookingTourId({ id, tourId: Number(tourId) }));
	},
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
	onSetBookingLang(id: any, lang: any) {
		dispatch(setBookingLang({ id, lang }));
	},
});

export default withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(BookingFlowData)),
);
