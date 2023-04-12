//Actions
import {
	makeBooking,
	makeSeatmapBooking,
	validateBookingLivePriceBreakup,
} from 'Thunks/booking';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { fetchOrderStatusConfirmation } from 'Thunks/order';
import { fetchPaymentGateway } from 'Thunks/paymentGateway';
import { fetchPricingForRange } from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import { fetchProductList } from 'Thunks/productList';
import { fetchReserveSessionKey } from 'Thunks/reserve';
import { fetchSelectedSeatsValidationDetails } from 'Thunks/seatsValidation';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchTickets } from 'Thunks/ticket';
//Thunks
import { fetchUserDetails } from 'Thunks/user';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';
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
	setPaymentError,
	setPromoCode,
	setUserDetails,
	setUserNameComplete,
} from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';
import { deleteInvalidSelectedSeat } from 'Actions/seatSelectionValidation';

//Constants
import {
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPE,
	SORT_TYPE,
} from 'Constants/constants';

import { getCardBin, getCardNumber } from './cardUtils';
import { isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils } from './productUtils';
//Utils
import {
	getBooking,
	getBreakup,
	getCardCheckFlag,
	getCheckoutMetadataById,
	getCitiesMap,
	getCurrentCity,
	getCurrentCurrency,
	getCustomPaymentFieldValues,
	getDomainConfig,
	getGeolocationCurrency,
	getGooglePayMerchantId,
	getGooglePaySignedJwt,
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
	getSandboxID,
	getSelectedSeatsValidationDetails,
	getTicketMap,
	getUser,
	getUserGeoLocation,
	hasAssociatedPaymentGateway as hasAssociatedPaymentGatewayfromStateUtils,
	isBot as isBotfromStateUtils,
} from './stateUtils';
import { getLocationObjectFromRouter } from './urlUtils';

export const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cookies' implicitly has an 'any' ... Remove this comment to see the full error message
	fetchUserDetails({ cookies }) {
		// @ts-expect-error TS(2345): Argument of type '{ cookies: any; }' is not assign... Remove this comment to see the full error message
		dispatch(fetchUserDetails({ cookies }));
	},
	fetchTrendingProducts(currentCityCode: any) {
		dispatch(
			fetchProductList({
				cityCode: currentCityCode,
				params: `sort-type=${SORT_TYPE.TRENDING}`,
			}),
		);
	},
	preMountDispatch(id: any) {
		dispatch(resetBookingStore({ id }));
	},
	// @ts-expect-error TS(7006): Parameter 'id' implicitly has an 'any' type.
	onMountDispatch(id: any, stage: any, currentCity: any) {
		dispatch(changePage(PAGE_TYPE.BOOKING));
		dispatch(fetchProduct({ id }));
		dispatch(
			fetchProductList({
				cityCode: currentCity?.cityCode,
				params: `sort-type=${SORT_TYPE.TRENDING}`,
			}),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCityMismatch({ cityCode, cookies }) {
		// @ts-expect-error TS(2345): Argument of type '{ cityCode: any; cookies: any; }... Remove this comment to see the full error message
		dispatch(changeCity({ cityCode, cookies }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onUrlChange({ id }) {
		dispatch(resetBookingStore({ id }));
		dispatch(fetchProduct({ id }));
		// @ts-expect-error TS(2345): Argument of type '{ id: any; }' is not assignable ... Remove this comment to see the full error message
		dispatch(fetchSimilarProducts({ id }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTimeChange({ id, time, defaultSelection }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; time: any; defaultSel... Remove this comment to see the full error message
		dispatch(setBookingTime({ id, time, defaultSelection }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onSlotChange({ id, pricing, time, tourId }) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTourChange({ id, tourId, defaultSelection }) {
		dispatch(
			setBookingTourId({ id, tourId: Number(tourId), defaultSelection }),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onVariantChange({ id, variantId, defaultSelection }) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	},
	onSeatMapChange({ id, seatMapInfo }: any) {
		dispatch(setBookingSeatMap({ id, seatMapInfo }));
	},
	onPeopleChange({ id, pricing, people }: any) {
		dispatch(setBookingPeople({ id, pricing, people }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onStageChange({ id, stage }) {
		dispatch(setBookingStage({ id, stage }));
	},
	onPromoCodeInputChange(e: any) {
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
	onSetPromoCode(promoCode: any) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onPromoCodeApply({ id }) {
		dispatch(applyPromoCode({ id }));
	},
	onUserNameComplete(userName: any) {
		dispatch(setUserNameComplete(userName));
	},
	onCardHolderNameChange(cardHolderName: any) {
		dispatch(setCardHolderName(cardHolderName));
	},
	onCardNumberChange(cardNumber: any) {
		dispatch(setCardNumber(cardNumber));
	},
	onMonthChange(month: any) {
		dispatch(setCardMonthExpiry(month));
	},
	onYearChange(year: any) {
		dispatch(setCardYearExpiry(year));
	},
	onCVVChange(cvv: any) {
		dispatch(setCardCVV(cvv));
	},
	onAddressChange(type: any, val: any) {
		dispatch(setCardAddress(type, val));
	},
	onUserDetailsChange(userDetails: any) {
		dispatch(setUserDetails(ownProps.router.query.id, userDetails));
	},
	// @ts-expect-error TS(7006): Parameter 'bookingRequest' implicitly has an 'any'... Remove this comment to see the full error message
	makeBooking(bookingRequest, successCallback, failureCallback) {
		dispatch(makeBooking(bookingRequest, successCallback, failureCallback));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	setPaymentError({ id, error }) {
		dispatch(setPaymentError({ id, error }));
	},
	// @ts-expect-error TS(7006): Parameter 'bookingRequest' implicitly has an 'any'... Remove this comment to see the full error message
	makeSeatmapBooking(bookingRequest, successCallback, failureCallback) {
		dispatch(
			makeSeatmapBooking(
				bookingRequest,
				successCallback,
				failureCallback,
			),
		);
	},
	getOrderStatusConfirmation(itineraryId: any) {
		dispatch(fetchOrderStatusConfirmation(itineraryId));
	},
	fetchPaymentGateway(tourCountry: any, bin: any) {
		dispatch(
			fetchPaymentGateway({
				tourCountry,
				lang: ownProps.router.query.lang,
				cardBin: bin,
			}),
		);
	},
	fetchTickets(secureId: any) {
		dispatch(fetchTickets({ secureId }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onValidateBookingLivePriceBreakup({ booking, pricing, product }: any) {
		return dispatch(
			validateBookingLivePriceBreakup({ booking, pricing, product }),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onTimeListClose(id: any) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; tourId: null; }' is n... Remove this comment to see the full error message
		dispatch(setBookingTourId({ id, tourId: null }));
		// @ts-expect-error TS(2345): Argument of type '{ id: any; variantId: null; }' i... Remove this comment to see the full error message
		dispatch(setBookingVariantId({ id, variantId: null }));
	},
	onUpdateCardDetails(id: any, paymentCardDetails: any) {
		dispatch(setCardDetails(id, paymentCardDetails));
	},
	onFetchSelectedSeatsValidationDetails(seatData: any) {
		dispatch(fetchSelectedSeatsValidationDetails(seatData));
	},
	onDeleteSeatFromSelectedSeatsValidationDetails(bookableId: any) {
		dispatch(deleteInvalidSelectedSeat(bookableId));
	},
	// @ts-expect-error TS(7006): Parameter 'paymentMethod' implicitly has an 'any' ... Remove this comment to see the full error message
	onSettingCustomPaymentFieldValue(paymentMethod, customFieldId, value) {
		dispatch(
			setCustomPaymentFieldValue(paymentMethod, customFieldId, value),
		);
	},
	onFetchPricingForDateRange({
		// @ts-expect-error TS(7031): Binding element 'productId' implicitly has an 'any... Remove this comment to see the full error message
		productId,
		// @ts-expect-error TS(7031): Binding element 'fromDate' implicitly has an 'any'... Remove this comment to see the full error message
		fromDate,
		// @ts-expect-error TS(7031): Binding element 'toDate' implicitly has an 'any' t... Remove this comment to see the full error message
		toDate,
		// @ts-expect-error TS(7031): Binding element 'selectedDate' implicitly has an '... Remove this comment to see the full error message
		selectedDate,
		// @ts-expect-error TS(7031): Binding element 'variantId' implicitly has an 'any... Remove this comment to see the full error message
		variantId,
		// @ts-expect-error TS(7031): Binding element 'lang' implicitly has an 'any' typ... Remove this comment to see the full error message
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
		// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
		id,
		// @ts-expect-error TS(7031): Binding element 'selectedDate' implicitly has an '... Remove this comment to see the full error message
		selectedDate,
		// @ts-expect-error TS(7031): Binding element 'selectedTime' implicitly has an '... Remove this comment to see the full error message
		selectedTime,
		// @ts-expect-error TS(7031): Binding element 'selectedPax' implicitly has an 'a... Remove this comment to see the full error message
		selectedPax,
		// @ts-expect-error TS(7031): Binding element 'selectedVariantId' implicitly has... Remove this comment to see the full error message
		selectedVariantId,
		// @ts-expect-error TS(7031): Binding element 'selectedTourId' implicitly has an... Remove this comment to see the full error message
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
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
	onUrgencyBannerRemove(val: any) {
		dispatch(setShouldRemoveUrgencyBanner(val));
	},
	onUrgencyBannerCouponApplied(val: any) {
		dispatch(setUrgencyBannerCouponApplied(val));
	},
});

export const mapStateToProps = (state: any, ownProps: any) => {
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
	const breakup = getBreakup(state, id);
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
		geolocationCurrency,
		domainConfig,
		isPriceFetchInProgress,
		isReservationKeyFetchInProgress,
		checkoutMetadata,
		hsid,
		breakup,
	};
};

export default {
	mapStateToProps,
	mapDispatchToProps,
};
