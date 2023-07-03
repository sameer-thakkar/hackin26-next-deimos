import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getCitiesMap,
	getCurrentCity,
	getCurrentCurrency,
	getCustomPaymentFieldValues,
	getDomainConfig,
	getGeolocationCurrency,
	getHost,
	getIsFetchingOrderStatusConfirmation,
	getOrderStatusConfirmationStatus,
	getPaymentGatewayCredentials,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getProductTags,
	getReservationKeyFetchingStatus,
	getSandboxID,
	getSelectedSeatsValidationDetails,
	getSupportedPaymentMethods,
	getTicketMap,
	getUser,
	getUserGeoLocation,
	isBot as isBotfromStateUtils,
} from 'Utils/stateUtils';

import {
	makeBooking,
	makeSeatmapBooking,
	validateBookingLivePriceBreakup,
} from 'Thunks/booking';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { fetchOrderStatusConfirmation } from 'Thunks/order';
import { fetchPricingForRange } from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import { fetchProductList } from 'Thunks/productList';
import { fetchReserveSessionKey } from 'Thunks/reserve';
import { fetchSelectedSeatsValidationDetails } from 'Thunks/seatsValidation';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchTickets } from 'Thunks/ticket';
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
	setCardFirst6,
	setCardHolderName,
	setCardLast4,
	setCardMonthExpiry,
	setCardNumber,
	setCardYearExpiry,
	setEncryptedCardDetails,
	setEncryptedCardValidity,
	setPaymentError,
	setPromoCode,
	setUserDetails,
	setUserNameComplete,
} from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';
import { deleteInvalidSelectedSeat } from 'Actions/seatSelectionValidation';

import {
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPE,
	SORT_TYPE,
} from 'Constants/constants';

import { getLocationObjectFromRouter } from './urlUtils';

export const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	fetchUserDetails({ cookies }: any) {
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
	onCityMismatch({ cityCode, cookies }: any) {
		// @ts-expect-error TS(2345): Argument of type '{ cityCode: any; cookies: any; }... Remove this comment to see the full error message
		dispatch(changeCity({ cityCode, cookies }));
	},
	onUrlChange({ id }: any) {
		dispatch(resetBookingStore({ id }));
		dispatch(fetchProduct({ id }));
		// @ts-expect-error TS(2345): Argument of type '{ id: any; }' is not assignable ... Remove this comment to see the full error message
		dispatch(fetchSimilarProducts({ id }));
	},
	onDateChange({ id, date }: any) {
		dispatch(setBookingDate({ id, date }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTimeChange({ id, time, defaultSelection }) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
	},
	onSlotChange({ id, pricing, time, tourId }: any) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	onTourChange({ id, tourId, defaultSelection }: any) {
		dispatch(
			setBookingTourId({ id, tourId: Number(tourId), defaultSelection }),
		);
	},
	onVariantChange({ id, variantId, defaultSelection }: any) {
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
	onStageChange({ id, stage }: any) {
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
	onCardFirst6Change(cardFirst6: any) {
		dispatch(setCardFirst6(cardFirst6));
	},
	onCardLast4Change(cardLast4: any) {
		dispatch(setCardLast4(cardLast4));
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
	changeEncryptedCardDetails({
		encryptedFieldName,
		encryptedFieldValue,
	}: any) {
		dispatch(
			setEncryptedCardDetails({
				encryptedFieldName,
				encryptedFieldValue,
			}),
		);
	},
	changeEncryptedCardValidity(isValid: boolean) {
		dispatch(setEncryptedCardValidity(isValid));
	},
	onUserDetailsChange(userDetails: any) {
		dispatch(setUserDetails(ownProps.router.query.id, userDetails));
	},
	makeBooking(
		bookingRequest: any,
		successCallback: any,
		failureCallback: any,
	) {
		dispatch(makeBooking(bookingRequest, successCallback, failureCallback));
	},
	setPaymentError({ id, error }: any) {
		dispatch(setPaymentError({ id, error }));
	},
	makeSeatmapBooking(
		bookingRequest: any,
		successCallback: any,
		failureCallback: any,
	) {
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
	fetchTickets(secureId: any) {
		dispatch(fetchTickets({ secureId }));
	},
	onFetchBreakup({ id, booking, pricing }: any) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onValidateBookingLivePriceBreakup({ booking, pricing, product }: any) {
		return dispatch(
			validateBookingLivePriceBreakup({ booking, pricing, product }),
		);
	},
	onFetchSeatmapBreakup({ id, booking, pricing }: any) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onTimeListClose(id: any) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; tourId: null; }' is n... Remove this comment to see the full error message
		dispatch(setBookingTourId({ id, tourId: null }));
		// @ts-expect-error TS(2345): Argument of type '{ id: any; variantId: null; }' i... Remove this comment to see the full error message
		dispatch(setBookingVariantId({ id, variantId: null }));
	},
	onFetchSelectedSeatsValidationDetails(seatData: any) {
		dispatch(fetchSelectedSeatsValidationDetails(seatData));
	},
	onDeleteSeatFromSelectedSeatsValidationDetails(bookableId: any) {
		dispatch(deleteInvalidSelectedSeat(bookableId));
	},
	onSettingCustomPaymentFieldValue(
		paymentMethod: any,
		customFieldId: any,
		value: any,
	) {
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
	}: any) {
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
	}: any) {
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
	onFetchCheckoutMetadata({ id, requestArray }: any) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
	onUrgencyBannerRemove(val: any) {
		dispatch(setShouldRemoveUrgencyBanner(val));
	},
	onUrgencyBannerCouponApplied(val: any) {
		dispatch(setUrgencyBannerCouponApplied(val));
	},
});

export type mappedStateTypes = {
	id?: string;
	lang?: string;
	location?: any;
	params?: any;
	paymentGateway?: any;
	paymentGatewayType?: any;
	paymentGatewayKey?: any;
	paymentMethodsInfo?: any;
	customPaymentFieldValues?: any;
	googlePayMerchantId?: any;
	googlePaySignedJwt?: any;
	isCardCheckRequired?: any;
	hasAssociatedPaymentGateway?: any;
	currentCity?: any;
	currentCityCode?: any;
	citiesMap?: any;
	product?: any;
	pricing?: any;
	booking?: any;
	paymentCard?: any;
	seatSVG?: any;
	seatMap?: any;
	user?: any;
	trendingProductIds?: any;
	currencies?: any;
	currencyCode?: any;
	ticketMap?: any;
	isFetchingOrderStatusConfirmation?: any;
	orderStatusConfirmation?: any;
	currentCityPhoneNumber?: any;
	host?: string;
	userGeoLocation?: any;
	isBot?: any;
	selectedSeatsValidationDetails?: any;
	productTags?: any;
	isDigitalExperienceProduct?: any;
	geolocationCurrency?: any;
	domainConfig?: any;
	isPriceFetchInProgress?: any;
	isReservationKeyFetchInProgress?: any;
	checkoutMetadata?: any;
	hsid?: any;
	breakup?: any;
	supportedPaymentMethods?: any;
	paymentGatewayCredentials?: any;
};

export const mapStateToProps = (
	state: any,
	ownProps: any,
): mappedStateTypes => {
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
	const supportedPaymentMethods = getSupportedPaymentMethods(state);
	const paymentGatewayCredentials = getPaymentGatewayCredentials(state);
	const customPaymentFieldValues = getCustomPaymentFieldValues(state);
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
		supportedPaymentMethods,
		paymentGatewayCredentials,
		customPaymentFieldValues,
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
		geolocationCurrency,
		domainConfig,
		isPriceFetchInProgress,
		isReservationKeyFetchInProgress,
		checkoutMetadata,
		hsid,
		breakup,
	};
};
