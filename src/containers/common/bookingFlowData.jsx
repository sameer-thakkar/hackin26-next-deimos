import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import Router, { withRouter } from 'next/router';
import PageLoader from 'Components/common/pageLoader';
import { fetchCalendarInventories } from 'Thunks/calendar';
import { fetchProduct } from 'Thunks/product';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { fetchPaymentGateway } from 'Thunks/paymentGateway';
import {
	setBookingDate,
	setBookingLang,
	setBookingTime,
	setBookingTourId,
} from 'Actions/booking';
import {
	setProductTypeAsDiscountedFuture,
	setProductTypeAsSingleTourDiscountedFuture,
} from 'Actions/discountedFutures';
import {
	getBooking,
	getCitiesMap,
	getCurrentCurrency,
	getDomainConfig,
	getPaymentGatewayKey,
	getPaymentGatewayType,
	getPricing,
	getProduct,
	getUserGeoLocation,
	getCalendarInventories,
} from 'Utils/stateUtils';

import { loadPaymentGateway } from 'Utils/paymentUtils';
import {
	getOfferBoosterLabel,
	getProductPageTitle,
	getTourCityCode,
	getTourCountryCode,
	hasComboVariants,
} from 'Utils/productUtils';
import { getLocationObjectFromRouter, getSourceFromUrl } from 'Utils/urlUtils';
import { write } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getAnalyticsFlowType,
	getCurrentBookingStage,
	getSelectedInventoryDiscount,
	getUpdatedPaxDetails,
	hasValidPax,
} from 'Utils/bookingFlowUtils';
import 'Utils/gen';
import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	computeDaysTillExperience,
	computeDaysTillExperienceWithTime,
} from 'Utils/dateUtils';
import { isCalendarDataAvailable } from 'Utils/calendarUtils';
import {
	ANALYTICS_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	PLATFORM,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import withCookies from 'HOC/withCookies';
import { RightArrowSvg } from 'Assets/svg/product';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import embedScript from 'Components/common/embedScript';
class BookingFlowData extends React.Component {
	state = {
		isDataLoaded: typeof window === 'undefined',
	};

	componentDidMount() {
		const {
			id,
			lang,
			pricing,
			product,
			paymentGatewayType,
			paymentGatewayKey,
			onFetchCalendarInventories,
			requestUserGeoLocation,
			onSetBookingLang,
			hasCalendarData,
		} = this.props;
		if (!window.google?.payments) {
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
				tourIds.forEach(tourId =>
					onFetchCalendarInventories({ id, tourId }),
				);
			} else {
				onFetchCalendarInventories({ id });
			}
		}
	}

	componentDidUpdate(prevProps) {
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

	sendAnalyticsEvents = prevBooking => {
		const {
			citiesMap,
			product,
			pricing,
			booking,
			domainConfig,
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
			variant => String(variant.id) === String(variantId),
		)?.[0];
		const { wanderfestOfferType } = variant || {};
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
				person => person.type === 'GENERAL',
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
				...(wanderfestOfferType && {
					Descriptor: getOfferBoosterLabel(wanderfestOfferType),
				}),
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
		const { product, pricing, booking, host, location } = this.props;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);
		if (!pricing || !stage || POST_CHECKOUT_STAGES.includes(stage))
			return null;
		return (
			<CustomHeader
				onSVGClick={() => Router.back()}
				className='booking-flow-header'
				icon={<RightArrowSvg />}
			>
				<BookingFlowHeader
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
		const { product, onFetchPaymentGateway, id, userGeoLocation } =
			this.props;
		const { userCountryCode } = userGeoLocation;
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

BookingFlowData.propTypes = {
	id: PropTypes.string,
	children: PropTypes.node,
	pricing: PropTypes.object,
	location: PropTypes.object,
	booking: PropTypes.object,
	params: PropTypes.object,
	product: PropTypes.object,
	citiesMap: PropTypes.object,
	onMountBookingFlow: PropTypes.func,
	onFetchCalendarInventories: PropTypes.func,
	onFetchProduct: PropTypes.func,
	onFetchPaymentGateway: PropTypes.func,
	onFetchCities: PropTypes.func,
	paymentGatewayType: PropTypes.string,
	paymentGatewayKey: PropTypes.string,
	onSetProductTypeAsDiscountedFuture: PropTypes.func,
	onSetSingleTourDiscountedFutures: PropTypes.func,
	onDateChange: PropTypes.func,
	onTimeChange: PropTypes.func,
	onTourChange: PropTypes.func,
	helmetFunctions: PropTypes.object,
	variantId: PropTypes.string,
	domainConfig: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => {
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
	const getInventoryData = tourId =>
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

const mapDispatchToProps = (dispatch, ownProps) => ({
	onFetchProduct(id) {
		dispatch(fetchProduct({ id, lang: ownProps.router.query.lang }));
	},
	onFetchCalendarInventories({ id, tourId }) {
		dispatch(fetchCalendarInventories({ id, tourId }));
	},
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
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onTourChange({ id, tourId }) {
		dispatch(setBookingTourId({ id, tourId: Number(tourId) }));
	},
	onSetProductTypeAsDiscountedFuture() {
		dispatch(setProductTypeAsDiscountedFuture());
	},
	onSetSingleTourDiscountedFutures() {
		dispatch(setProductTypeAsSingleTourDiscountedFuture());
	},
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
	onSetBookingLang(id, lang) {
		dispatch(setBookingLang({ id, lang }));
	},
});

export default withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(BookingFlowData)),
);
