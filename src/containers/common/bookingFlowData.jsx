import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import Router, { withRouter } from 'next/router';
import PageLoader from 'Components/common/pageLoader';
import { fetchPricing } from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { checkApplePayAvailability } from 'Thunks/applePay';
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
	getPaymentGatewayKey,
	getPaymentGatewayType,
	getPricing,
	getProduct,
	getSandboxID,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { loadPaymentGateway } from 'Utils/paymentUtils';
import {
	getProductPageTitle,
	getTourCityCode,
	getTourCountryCode,
	hasComboVariants,
} from 'Utils/productUtils';
import { getLocationObjectFromRouter, getSourceFromUrl } from 'Utils/urlUtils';
import { write } from 'Utils/localStoreUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	checkVariantIdValidity,
	getAnalyticsFlowType,
	getCurrentBookingStage,
	hasValidPax,
	getUpdatedPaxDetails,
} from 'Utils/bookingFlowUtils';
import 'Utils/gen';
import { trackEvent } from 'Utils/analytics';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import {
	COOKIE,
	FLEXIBLE_START_TIME,
	PAYMENT_GATEWAY_TYPE,
	PLATFORM,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import withCookies from 'HOC/withCookies';

class BookingFlowData extends React.Component {
	state = {
		isDataLoaded: false,
	};

	componentDidMount() {
		const {
			id,
			lang,
			pricing,
			product,
			paymentGatewayType,
			paymentGatewayKey,
			onFetchPricing,
			requestUserGeoLocation,
			onSetBookingLang,
			variantId,
		} = this.props;
		window.scrollTo(0, 0);
		this.updateDocumentTitle();
		onFetchPricing({
			id,
			...(checkVariantIdValidity(product, variantId) &&
				hasComboVariants(product) && { variantId }),
		});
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
	}

	componentDidUpdate(prevProps) {
		const {
			paymentGatewayType,
			paymentGatewayKey,
			product,
			pricing,
			citiesMap,
			selectScreenVariant,
		} = this.props;
		const { isDataLoaded } = this.state;
		if (prevProps.pricing !== pricing) {
			if (pricing && product && !isDataLoaded) {
				this.setState({
					isDataLoaded: true,
				});
			}
		}
		if (product && pricing && citiesMap) {
			this.sendAnalyticsEvents(prevProps.booking, selectScreenVariant);
		}
		if (!prevProps.paymentGatewayType && paymentGatewayType) {
			loadPaymentGateway(
				paymentGatewayType,
				paymentGatewayKey,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	sendAnalyticsEvents = (prevBooking, selectScreenVariant) => {
		const { citiesMap, product, pricing, booking } = this.props;
		const {
			id,
			selectedDate: date,
			selectedTime: time,
			selectedTourId: tourId,
			selectionMap,
			groupSize,
		} = booking;
		if (!pricing) return;
		const {
			selectedDate: prevDate,
			selectedTime: prevTime,
			selectionMap: prevSelectionMap,
			groupSize: prevGroupSize,
			selectedTourId: prevTourId,
		} = prevBooking;
		const flowType = getAnalyticsFlowType(pricing);
		if (date && date !== prevDate) {
			const timeZone = citiesMap.getIn([
				getTourCityCode(product),
				'timeZone',
			]);
			trackEvent({
				eventName: 'Experience Date Selected',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Experience Date': date,
				'Lead Time Days': computeDaysTillExperience(date, timeZone),
				'Select Screen Variant': selectScreenVariant,
			});
		}
		if (time && time !== FLEXIBLE_START_TIME && time !== prevTime) {
			trackEvent({
				eventName: 'Experience Time Selected',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Experience Time': time,
				'Select Screen Variant': selectScreenVariant,
			});
		}
		if (tourId && tourId !== prevTourId) {
			trackEvent({
				eventName: 'Experience Variant Selected',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Experience Tour ID': Number(tourId),
				'Select Screen Variant': selectScreenVariant,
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
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Is Group': !!groupSize,
				'Pax Type': updatedPaxType,
				'Pax Count': updatePaxCount,
			});
		}
	};

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title = getProductPageTitle(product) || document.title;
	};

	onPaymentGatewayLoaded = () => {
		const { paymentGatewayType, onCheckApplePayAvailability } = this.props;
		if (paymentGatewayType === PAYMENT_GATEWAY_TYPE.STRIPE) {
			onCheckApplePayAvailability();
		}
	};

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
				svgSymbolId='rightArrow'
			>
				<BookingFlowHeader
					title={headerTitle}
					stage={stage}
					pricing={pricing}
					booking={booking}
					host={host}
					product={product}
				/>
			</CustomHeader>
		);
	};

	postProductFetch = () => {
		const { product, onFetchPaymentGateway } = this.props;
		onFetchPaymentGateway(getTourCountryCode(product));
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
	onFetchPricing: PropTypes.func,
	onFetchProduct: PropTypes.func,
	onFetchPaymentGateway: PropTypes.func,
	onFetchCities: PropTypes.func,
	paymentGatewayType: PropTypes.string,
	paymentGatewayKey: PropTypes.string,
	onCheckApplePayAvailability: PropTypes.func,
	onSetProductTypeAsDiscountedFuture: PropTypes.func,
	onSetSingleTourDiscountedFutures: PropTypes.func,
	onDateChange: PropTypes.func,
	onTimeChange: PropTypes.func,
	onTourChange: PropTypes.func,
	helmetFunctions: PropTypes.object,
	variantId: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const { query: params, pathname, asPath } = ownProps.router;
	const { id, lang } = params;
	const { cookies } = ownProps;
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const paymentGatewayType = getPaymentGatewayType(state);
	const paymentGatewayKey = getPaymentGatewayKey(state);
	const currentCityCode = state.get('city').get('currentCityCode');
	const citiesMap = getCitiesMap(state);
	const userGeoLocation = getUserGeoLocation(state);
	const currencyCode =
		getCurrentCurrency(state) ||
		state.getIn([
			'city',
			'citiesMap',
			currentCityCode,
			'country',
			'currency',
			'code',
		]);
	const sandboxId = getSandboxID(state);
	const evaluatedSelectScreenVariant = getABTestingVariantBySandboxId(
		EXPERIMENT_NAMES.SELECT_SCREEN_REVAMP,
		sandboxId,
		true,
	);
	const selectScreenVariantFromCookie = cookies?.get(
		COOKIE.SELECT_SCREEN_VARIANT,
	);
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
		selectScreenVariant:
			selectScreenVariantFromCookie || evaluatedSelectScreenVariant,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onFetchPricing({ id, variantId }) {
		dispatch(
			fetchPricing({
				productId: id,
				lang: ownProps.router.query.lang,
				variantId,
			}),
		);
	},
	onFetchProduct(id) {
		dispatch(fetchProduct({ id, lang: ownProps.router.query.lang }));
	},
	onFetchPaymentGateway(country) {
		dispatch(
			fetchPaymentGateway({
				tourCountry: country,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onCheckApplePayAvailability() {
		dispatch(checkApplePayAvailability());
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
