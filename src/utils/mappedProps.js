import {
	applyPromoCode,
	resetBookingStore,
	setBookingDate,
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
	setPaymentError,
} from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { deleteInvalidSelectedSeat } from 'Actions/seatSelectionValidation';
import {
	getBooking,
	getCardCheckFlag,
	getCheckoutMetadataById,
	getCitiesMap,
	getCurrentCity,
	getCurrentCurrency,
	getCustomPaymentFieldValues,
	getGooglePayMerchantId,
	getGooglePaySignedJwt,
	getDomainConfig,
	getGeolocationCurrency,
	getHost,
	getIsFetchingOrderStatusConfirmation,
	getOrderStatusConfirmationStatus,
	getPaymentGateway,
	getPaymentGatewayKey,
	getPaymentGatewayType,
	getPaymentMethodsInfo,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getProductTags,
	getReservationKeyFetchingStatus,
	getSelectedSeatsValidationDetails,
	getTicketMap,
	getUser,
	getUserGeoLocation,
	hasAssociatedPaymentGateway as hasAssociatedPaymentGatewayfromStateUtils,
	isBot as isBotfromStateUtils,
	isSingleTourDiscountedFuture as isSingleTourDiscountedFuturefromStateUtils,
	getSandboxID,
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
import { fetchProductList } from 'Thunks/productList';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { makeBooking, makeSeatmapBooking } from 'Thunks/booking';
import { fetchPaymentGateway } from 'Thunks/paymentGateway';
import { fetchProduct } from 'Thunks/product';
import { fetchTickets } from 'Thunks/ticket';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { fetchSelectedSeatsValidationDetails } from 'Thunks/seatsValidation';
import { fetchOrderStatusConfirmation } from 'Thunks/order';
import { getLocationObjectFromRouter } from './urlUtils';
import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';
import { fetchPricingForRange } from 'Thunks/pricing';
import { fetchReserveSessionKey } from 'Thunks/reserve';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';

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
	onMountDispatch(id, stage, currentCity) {
		dispatch(changePage(PAGE_TYPE.BOOKING));
		dispatch(fetchProduct({ id }));
		dispatch(
			fetchProductList({
				cityCode: currentCity?.cityCode,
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
		dispatch(fetchSimilarProducts({ id }));
	},
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time, defaultSelection }) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
	},
	onSlotChange({ id, pricing, time, tourId }) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	onTourChange({ id, tourId, defaultSelection }) {
		dispatch(
			setBookingTourId({ id, tourId: Number(tourId), defaultSelection }),
		);
	},
	onVariantChange({ id, variantId, defaultSelection }) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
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
	makeBooking(bookingRequest, successCallback, failureCallback) {
		dispatch(makeBooking(bookingRequest, successCallback, failureCallback));
	},
	setPaymentError({ id, error }) {
		dispatch(setPaymentError({ id, error }));
	},
	makeSeatmapBooking(bookingRequest, successCallback, failureCallback) {
		dispatch(
			makeSeatmapBooking(
				bookingRequest,
				successCallback,
				failureCallback,
			),
		);
	},
	getOrderStatusConfirmation(itineraryId) {
		dispatch(fetchOrderStatusConfirmation(itineraryId));
	},
	fetchPaymentGateway(tourCountry, bin) {
		dispatch(
			fetchPaymentGateway({
				tourCountry,
				lang: ownProps.router.query.lang,
				cardBin: bin,
			}),
		);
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
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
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
	onFetchPricingForDateRange({
		productId,
		fromDate,
		toDate,
		selectedDate,
		variantId,
		lang,
	}) {
		dispatch(
			fetchPricingForRange({
				productId,
				fromDate,
				toDate,
				variantId,
				lang,
				selectedDate,
			}),
		);
	},
	onFetchReserveSessionKey({
		id,
		selectedDate,
		selectedTime,
		selectedPax,
		selectedVariantId,
		selectedTourId,
	}) {
		return dispatch(
			fetchReserveSessionKey({
				id,
				selectedDate,
				selectedTime,
				selectedPax,
				selectedVariantId,
				selectedTourId,
			}),
		);
	},
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
});

export const mapStateToProps = (state, ownProps) => {
	const { id, lang } = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const params = ownProps.router.query;
	const booking = getBooking(state, id);
	const { selectedVariantId } = booking;
	const currentCityCode = state?.city?.currentCityCode;
	const currentCityPhoneNumber = getCurrentCity(state)
		? getCurrentCity(state)?.phoneNumber
		: HEADOUT_SUPPORT_LINE;
	const currentCity = state?.city?.citiesMap?.[currentCityCode];
	const product = getProduct(state, id);
	const citiesMap = getCitiesMap(state);
	const pricing = getPricing(state, id);
	const seatMap = state?.seatMap?.[Number(id)]
		? state?.seatMap?.[Number(id)]
		: null;
	const trendingProductIds =
		state?.productList?.[currentCityCode]?.[
			`sort-type=${SORT_TYPE.TRENDING}`
		]?.productIdList || [];
	const paymentCard = state?.paymentCard;
	const isCardCheckRequired = getCardCheckFlag(state);
	const hasAssociatedPaymentGateway =
		hasAssociatedPaymentGatewayfromStateUtils(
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
	const googlePayMerchantId = getGooglePayMerchantId(state);
	const googlePaySignedJwt = getGooglePaySignedJwt(state);
	const seatSVG = state?.seatSVGs?.[String(id)]?.svg;
	const user = getUser(state);
	const currencies = state?.currencies;
	const currencyCode =
		getCurrentCurrency(state) ||
		state?.city?.citiesMap?.[currentCityCode]?.country?.currency?.code;
	const ticketMap = getTicketMap(state);
	const isFetchingOrderStatusConfirmation =
		getIsFetchingOrderStatusConfirmation(state);
	const orderStatusConfirmation = getOrderStatusConfirmationStatus(state);
	const host = getHost(state);
	const hsid = getSandboxID(state);
	const isBot = isBotfromStateUtils(state);
	const userGeoLocation = getUserGeoLocation(state);
	const geolocationCurrency = getGeolocationCurrency(state);
	const selectedSeatsValidationDetails =
		getSelectedSeatsValidationDetails(state);
	const productTags = getProductTags(state, id, booking);
	const isSelfCreditProduct =
		isSelfCreditProductfromProductUtils(productTags);
	const isGiftCreditProduct =
		isGiftCreditProductfromProductUtils(productTags);
	const isSingleTourDiscountedFuture =
		isSingleTourDiscountedFuturefromStateUtils(state);
	const isDigitalExperienceProduct =
		isDigitalExperienceProductfromProductUtils(product);
	const domainConfig = getDomainConfig(state);
	const isReservationKeyFetchInProgress = getReservationKeyFetchingStatus(
		state,
		id,
		selectedVariantId,
	);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });

	return {
		id,
		lang,
		location,
		params,
		paymentGateway,
		paymentGatewayType,
		paymentGatewayKey,
		paymentMethodsInfo,
		customPaymentFieldValues,
		googlePayMerchantId,
		googlePaySignedJwt,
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
		currentCityPhoneNumber,
		host,
		userGeoLocation,
		isBot,
		selectedSeatsValidationDetails,
		productTags,
		isDigitalExperienceProduct,
		isSingleTourDiscountedFuture,
		geolocationCurrency,
		domainConfig,
		isPriceFetchInProgress,
		isReservationKeyFetchInProgress,
		checkoutMetadata,
		hsid,
	};
};

export default {
	mapStateToProps,
	mapDispatchToProps,
};
