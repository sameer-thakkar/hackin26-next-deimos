import { List } from 'immutable';
import {
	applyPromoCode,
	resetBookingStore,
	setBookingDate,
	setBookingLang,
	setBookingPeople,
	setBookingSeatMap,
	setBookingSlot,
	setBookingStage,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setCardAddress,
	setCardCVV,
	setCardDetails,
	setCardHolderName,
	setCardMonthExpiry,
	setCardNumber,
	setCardYearExpiry,
	setPromoCode,
	setUserDetails,
	setUserNameComplete,
} from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { deleteInvalidSelectedSeat } from 'Actions/seatSelectionValidation';
import {
	getBooking,
	getCardCheckFlag,
	getCitiesMap,
	getCurrentCity,
	getCurrentCurrency,
	getCustomPaymentFieldValues,
	getGeolocationCurrency,
	getHost,
	getIsFetchingOrderStatusConfirmation,
	getOrderStatusConfirmationStatus,
	getPaymentGateway,
	getPaymentGatewayKey,
	getPaymentGatewayType,
	getPaymentMethodsInfo,
	getPricing,
	getProduct,
	getProductTags,
	getSelectedSeatsValidationDetails,
	getTicketMap,
	getUser,
	getUserGeoLocation,
	hasAssociatedPaymentGateway as hasAssociatedPaymentGatewayfromStateUtils,
	isBot as isBotfromStateUtils,
	isSingleTourDiscountedFuture as isSingleTourDiscountedFuturefromStateUtils,
} from './stateUtils';
import { getCardBin, getCardNumber } from './cardUtils';
import {
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isGiftCreditProduct as isGiftCreditProductfromProductUtils,
	isSelfCreditProduct as isSelfCreditProductfromProductUtils,
} from './productUtils';
import {
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import { fetchUserDetails } from 'Thunks/user';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { fetchProductList } from 'Thunks/productList';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { makeBooking, makeSeatmapBooking } from 'Thunks/booking';
import { fetchPaymentGateway } from 'Thunks/paymentGateway';
import { fetchProduct } from 'Thunks/product';
import { fetchPricing } from 'Thunks/pricing';
import { fetchTickets } from 'Thunks/ticket';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { checkApplePayAvailability } from 'Thunks/applePay';
import { fetchCities } from 'Thunks/city';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { fetchSelectedSeatsValidationDetails } from 'Thunks/seatsValidation';
import { fetchOrderStatusConfirmation } from 'Thunks/order';
import { getLocationObjectFromRouter } from './urlUtils';
import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';

export const mapDispatchToProps = (dispatch, ownProps) => ({
	fetchUserDetails({ cookies }) {
		dispatch(fetchUserDetails({ cookies }));
	},
	fetchTrendingProducts(currentCityCode) {
		dispatch(
			fetchProductList({
				cityCode: currentCityCode,
				params: `sort-type=${SORT_TYPE.TRENDING}`,
			}),
		);
	},
	preMountDispatch(id) {
		dispatch(resetBookingStore({ id }));
	},
	onBookingFlowMount(id) {
		dispatch(fetchCities());
		dispatch(resetBookingStore({ id }));
		dispatch(changePage(PAGE_TYPE.BOOKING));
		dispatch(setBookingLang({ id, lang: ownProps.router.query.lang }));
		dispatch(fetchProduct({ id, lang: ownProps.router.query.lang }));
		dispatch(fetchUserGeoLocation());
		dispatch(fetchPricing({ productId: id }));
	},
	onMountDispatch(id, stage, currentCity) {
		dispatch(changePage(PAGE_TYPE.BOOKING));
		dispatch(fetchProduct({ id }));
		dispatch(fetchPricing({ productId: id }));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode: currentCity.get('cityCode'),
				depth: 1,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: currentCity.get('cityCode'),
				params: `sort-type=${SORT_TYPE.TRENDING}`,
			}),
		);
	},
	onCityMismatch({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
	onUrlChange({ id }) {
		dispatch(resetBookingStore({ id }));
		dispatch(fetchProduct({ id }));
		dispatch(fetchPricing({ productId: id }));
		dispatch(fetchSimilarProducts({ id }));
	},
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onSlotChange({ id, pricing, time, tourId }) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	onTourChange({ id, tourId }) {
		dispatch(setBookingTourId({ id, tourId: Number(tourId) }));
	},
	onVariantChange({ id, variantId }) {
		dispatch(setBookingVariantId({ id, variantId: Number(variantId) }));
	},
	onSeatMapChange({ id, seatMapInfo }) {
		dispatch(setBookingSeatMap({ id, seatMapInfo }));
	},
	onPeopleChange({ id, pricing, people }) {
		dispatch(setBookingPeople({ id, pricing, people }));
	},
	onStageChange({ id, stage }) {
		dispatch(setBookingStage({ id, stage }));
	},
	onPromoCodeInputChange(e) {
		let value = null;
		if (typeof e === 'string') {
			value = e.toUpperCase();
		} else {
			value = e.target.value.toUpperCase();
		}
		dispatch(
			setPromoCode({
				id: ownProps.router.query.id,
				promoCode: value,
			}),
		);
	},
	onSetPromoCode(promoCode) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
	onPromoCodeApply({ id }) {
		dispatch(applyPromoCode({ id }));
	},
	onUserNameComplete(userName) {
		dispatch(setUserNameComplete(userName));
	},
	onCardHolderNameChange(cardHolderName) {
		dispatch(setCardHolderName(cardHolderName));
	},
	onCardNumberChange(cardNumber) {
		dispatch(setCardNumber(cardNumber));
	},
	onMonthChange(month) {
		dispatch(setCardMonthExpiry(month));
	},
	onYearChange(year) {
		dispatch(setCardYearExpiry(year));
	},
	onCVVChange(cvv) {
		dispatch(setCardCVV(cvv));
	},
	onAddressChange(type, val) {
		dispatch(setCardAddress(type, val));
	},
	onUserDetailsChange(userDetails) {
		dispatch(setUserDetails(ownProps.router.query.id, userDetails));
	},
	makeBooking(bookingRequest, callback) {
		dispatch(makeBooking(bookingRequest, callback));
	},
	makeSeatmapBooking(bookingRequest, callback) {
		dispatch(makeSeatmapBooking(bookingRequest, callback));
	},
	getOrderStatusConfirmation(itineraryId) {
		dispatch(fetchOrderStatusConfirmation(itineraryId));
	},
	fetchPaymentGateway(tourCountry, bin) {
		dispatch(fetchPaymentGateway(tourCountry, bin));
	},
	fetchTickets(secureId) {
		dispatch(fetchTickets({ secureId }));
	},
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onCheckApplePayAvailability() {
		dispatch(checkApplePayAvailability());
	},
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
	},
	onFetchPricing(id) {
		dispatch(fetchPricing({ productId: id }));
	},
	onUpdateCardDetails(id, paymentCardDetails) {
		dispatch(setCardDetails(id, paymentCardDetails));
	},
	onFetchSelectedSeatsValidationDetails(seatData) {
		dispatch(fetchSelectedSeatsValidationDetails(seatData));
	},
	onDeleteSeatFromSelectedSeatsValidationDetails(bookableId) {
		dispatch(deleteInvalidSelectedSeat(bookableId));
	},
	onSettingCustomPaymentFieldValue(paymentMethod, customFieldId, value) {
		dispatch(
			setCustomPaymentFieldValue(paymentMethod, customFieldId, value),
		);
	},
});

export const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const params = ownProps.router.query;
	const booking = getBooking(state, id);
	const currentCityCode = state.get('city').get('currentCityCode');
	const currentCityPhoneNumber = getCurrentCity(state)
		? getCurrentCity(state).get('phoneNumber')
		: HEADOUT_SUPPORT_LINE;
	const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
	const product = getProduct(state, id);
	const citiesMap = getCitiesMap(state);
	const pricing = getPricing(state, id);
	const seatMap = state.hasIn(['seatMap', Number(id)])
		? state.getIn(['seatMap', Number(id)])
		: null;
	const trendingProductIds =
		state.getIn([
			'productList',
			currentCityCode,
			`sort-type=${SORT_TYPE.TRENDING}`,
			'productIdList',
		]) || new List();
	const isApplePayAvailable = state.getIn(['applePayStore', 'isAvailable']);
	const paymentCard = state.get('paymentCard');
	const isCardCheckRequired = getCardCheckFlag(state);
	const hasAssociatedPaymentGateway = hasAssociatedPaymentGatewayfromStateUtils(
		state,
		getCardBin(getCardNumber({ paymentCard })),
	);
	const paymentGateway = getPaymentGateway(
		state,
		getCardBin(getCardNumber({ paymentCard })),
		isCardCheckRequired,
		hasAssociatedPaymentGateway,
	);
	const paymentGatewayType = getPaymentGatewayType(state);
	const paymentGatewayKey = getPaymentGatewayKey(state);
	const paymentMethodsInfo = getPaymentMethodsInfo(state);
	const customPaymentFieldValues = getCustomPaymentFieldValues(state);
	const seatSVG = state.getIn(['seatSVGs', String(id), 'svg']);
	const user = getUser(state);
	const currencies = state.get('currencies');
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
	const ticketMap = getTicketMap(state);
	const isFetchingOrderStatusConfirmation = getIsFetchingOrderStatusConfirmation(
		state,
	);
	const orderStatusConfirmation = getOrderStatusConfirmationStatus(state);
	const host = getHost(state);
	const isBot = isBotfromStateUtils(state);
	const userGeoLocation = getUserGeoLocation(state);
	const geolocationCurrency = getGeolocationCurrency(state);
	const selectedSeatsValidationDetails = getSelectedSeatsValidationDetails(
		state,
	);
	const productTags = getProductTags(state, id, booking).toJS();
	const isSelfCreditProduct = isSelfCreditProductfromProductUtils(
		productTags,
	);
	const isGiftCreditProduct = isGiftCreditProductfromProductUtils(
		productTags,
	);
	const isSingleTourDiscountedFuture = isSingleTourDiscountedFuturefromStateUtils(
		state,
	);
	const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
		product,
	);
	return {
		id,
		location,
		params,
		paymentGateway,
		paymentGatewayType,
		paymentGatewayKey,
		paymentMethodsInfo,
		customPaymentFieldValues,
		isCardCheckRequired,
		isSelfCreditProduct,
		isGiftCreditProduct,
		hasAssociatedPaymentGateway,
		currentCity,
		currentCityCode,
		citiesMap,
		product,
		pricing,
		booking,
		paymentCard,
		seatSVG,
		seatMap,
		user,
		trendingProductIds,
		currencies,
		currencyCode,
		ticketMap,
		isFetchingOrderStatusConfirmation,
		orderStatusConfirmation,
		isApplePayAvailable,
		currentCityPhoneNumber,
		host,
		userGeoLocation,
		isBot,
		selectedSeatsValidationDetails,
		productTags,
		isDigitalExperienceProduct,
		isSingleTourDiscountedFuture,
		geolocationCurrency,
	};
};

export default {
	mapStateToProps,
	mapDispatchToProps,
};
