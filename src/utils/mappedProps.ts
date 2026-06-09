import type { TSavedCard } from 'src/types/pricing';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode as getZCityByCode,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';

import type { TPaymentCard } from 'Components/common/paymentFields/interface';

import {
	getBooking,
	getBookingTgids,
	getBreakup,
	getCheckoutMetadataById,
	getCurrentCurrency,
	getCustomPaymentFieldValues,
	getDomainConfig,
	getHost,
	getLocationCurrency,
	getPaymentGatewayCredentials,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getProductTags,
	getReservationKeyFetchingStatus,
	getSandboxID,
	getSavedCards,
	getSelectedSeatsValidationDetails,
	getSupportedPaymentMethods,
	getUser,
	getUserGeoLocation,
	hasCheckoutFlowSDKEnabledForCard,
	isBot as isBotfromStateUtils,
} from 'Utils/stateUtils';

import type { TBookingRequest } from 'Thunks/booking';
import { makeBooking, validateBookingLivePriceBreakup } from 'Thunks/booking';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { fetchPricingForRange } from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import { fetchProductList } from 'Thunks/productList';
import { fetchSelectedSeatsValidationDetails } from 'Thunks/seatsValidation';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchUserDetails } from 'Thunks/user';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';
import {
	applyPromoCode,
	madeBooking,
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
	setCardBin,
	setCardCVV,
	setCardFirst6,
	setCardHolderName,
	setCardLast4,
	setCardMonthExpiry,
	setCardNumber,
	setCardValidity,
	setCardYearExpiry,
	setCheckoutPaymentFieldValidities,
	setEncryptedCardDetails,
	setPaymentError,
	setPromoCode,
	setUserDetails,
	setUserNameComplete,
	toggleCustomFieldValidationError,
} from 'Actions/booking';
import { changePage } from 'Actions/page';
import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';
import { deleteInvalidSelectedSeat } from 'Actions/seatSelectionValidation';
import { getAllPaxTypes } from 'Reducers/paxStore';
import type { PaxTypes } from 'ReduxTypes/paxStore';
import type { TAppDispatch, TRootState } from 'ReduxTypes/rootState';

import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';
import {
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPE,
	SORT_TYPE,
} from 'Constants/constants';

import { getLocationObjectFromRouter } from './urlUtils';

const getOwnPropsZState = (ownProps: any) => ownProps?.zState ?? {};

const getCurrentCityFromState = (state: any) => {
	const currentCityCode = getZCurrentCityCode(state);
	const currentCity = currentCityCode
		? getZCityByCode(state, currentCityCode)
		: undefined;

	return currentCity ?? getZCurrentCity(state);
};

const getCitiesMapFromState = (state: any) => {
	const citiesMap = getZCitiesMap(state);
	return Object.keys(citiesMap).length > 0 ? citiesMap : undefined;
};

export const mapDispatchToProps = (dispatch: TAppDispatch, ownProps: any) => ({
	fetchUserDetails({ cookies }: any) {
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

	setCustomFieldValidationError({ id, customFieldValidationError }: any) {
		dispatch(
			toggleCustomFieldValidationError({
				id,
				customFieldValidationError,
			}),
		);
	},
	// @ts-expect-error TS(7006): Parameter 'id' implicitly has an 'any' type.
	onMountDispatch(id: any, stage: any, currentCity: any) {
		dispatch(changePage(PAGE_TYPE.BOOKING));
		dispatch(
			fetchProduct({
				id,
				message: `checkout page - client - ${window?.location?.href}`,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: currentCity?.cityCode,
				params: `sort-type=${SORT_TYPE.TRENDING}`,
			}),
		);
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
			setBookingTourId({
				id,
				tourId: tourId ? Number(tourId) : null,
				defaultSelection,
			}),
		);
	},
	onVariantChange({ id, variantId, defaultSelection }: any) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: variantId ? Number(variantId) : null,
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
	onCardHolderNameChange(cardHolderName: string) {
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
	onCardBinChange(cardBin: string) {
		dispatch(setCardBin(cardBin));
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
	}: {
		encryptedFieldName: string;
		encryptedFieldValue: string;
	}) {
		dispatch(
			setEncryptedCardDetails({
				encryptedFieldName,
				encryptedFieldValue,
			}),
		);
	},
	setCardValidity(isValid: boolean) {
		dispatch(setCardValidity(isValid));
	},
	setCheckoutPaymentFieldValidities(paymentFieldValidities: boolean) {
		dispatch(setCheckoutPaymentFieldValidities(paymentFieldValidities));
	},
	onUserDetailsChange(userDetails: any) {
		dispatch(setUserDetails(ownProps.router.query.id, userDetails));
	},
	makeBooking({
		bookingRequest,
		successCallback,
		failureCallback,
	}: {
		bookingRequest: TBookingRequest;
		successCallback: any;
		failureCallback: any;
	}) {
		dispatch(
			makeBooking({ bookingRequest, successCallback, failureCallback }),
		);
	},
	setPaymentError({ id, error }: any) {
		dispatch(setPaymentError({ id, error }));
	},
	onFetchBreakup({ id, booking, pricing, fetchBreakupForAllBookings }: any) {
		dispatch(
			fetchBreakup({ id, booking, pricing, fetchBreakupForAllBookings }),
		);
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
		dispatch(setBookingTourId({ id, tourId: null }));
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
	onFetchCheckoutMetadata({ id, requestArray }: any) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
	onUrgencyBannerRemove(val: any) {
		dispatch(setShouldRemoveUrgencyBanner(val));
	},
	onUrgencyBannerCouponApplied(val: any) {
		dispatch(setUrgencyBannerCouponApplied(val));
	},
	resetBookingStatus(id: string) {
		dispatch(
			madeBooking({
				id,
				status: '',
			}),
		);
	},
});

export type TSupportedPaymentMethods = {
	customFields: any;
	displayName: string;
	metadata?: {
		parameters?: string;
		scriptUrl?: string;
		saveCardEnabled?: boolean;
		saveCardSupportedNetworks?: string[];
		isPromotionalMessagingEnabled?: boolean;
		sdkType?: 'FLOW';
	} | null;
	paymentGateway: string;
	paymentGatewayType: TPaymentGatewayType;
	paymentMethod: TPaymentMethod;
}[];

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
	paymentCard?: TPaymentCard;
	seatSVG?: any;
	seatMap?: any;
	user?: any;
	trendingProductIds?: any;
	currencies?: any;
	currencyCode?: any;
	currentCityPhoneNumber?: any;
	host?: string;
	userGeoLocation?: any;
	isBot?: any;
	selectedSeatsValidationDetails?: any;
	productTags?: any;
	isDigitalExperienceProduct?: any;
	locationCurrency?: any;
	domainConfig?: any;
	isPriceFetchInProgress?: any;
	isReservationKeyFetchInProgress?: any;
	checkoutMetadata?: any;
	hsid?: any;
	breakup?: any;
	isFetchingBreakup?: boolean;
	supportedPaymentMethods?: TSupportedPaymentMethods;
	savedCards?: TSavedCard[];
	paymentGatewayCredentials?: any;
	numberOfBookingTGIDs?: number;
	paxTypes?: PaxTypes;
	isCheckoutFlowSDKEnabledForCard?: boolean;
};

export const mapStateToProps = (
	state: TRootState,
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
	const { selectedVariantId } = booking ?? {};
	const zState = getOwnPropsZState(ownProps);
	const currentCity = getCurrentCityFromState(zState);
	const currentCityCode =
		currentCity?.cityCode ?? getZCurrentCityCode(zState);
	const currentCityPhoneNumber =
		currentCity?.phoneNumber || HEADOUT_SUPPORT_LINE;
	const product = getProduct(state, id);
	const citiesMap = getCitiesMapFromState(zState);
	const currentCityKey = currentCityCode || '';
	const pricing = getPricing(state, id);
	const breakup = getBreakup(state);
	// `seatMap` is not a Redux slice — this lookup is always undefined at runtime.
	// Kept for legacy callers; consumers that care should migrate to `seatSVGs`.
	const seatMap =
		(state as any)?.seatMap?.[Number(id)] !== undefined
			? (state as any).seatMap[Number(id)]
			: null;
	const trendingProductIds =
		state?.productList?.[currentCityKey]?.[
			`sort-type=${SORT_TYPE.TRENDING}`
		]?.productIdList || [];
	// `state.paymentCard` is a union across booking stages; consumer expects the
	// fully-populated `TPaymentCard` shape, so widen here.
	const paymentCard = state?.paymentCard as TPaymentCard | undefined;
	const supportedPaymentMethods = getSupportedPaymentMethods(state);
	const savedCards = getSavedCards(state);
	const paymentGatewayCredentials = getPaymentGatewayCredentials(state);
	const customPaymentFieldValues = getCustomPaymentFieldValues(state);
	const seatSVG = (state?.seatSVGs as Record<string, { svg?: unknown }>)?.[
		String(id)
	]?.svg;
	const user = getUser(state);
	const currencies = state?.currencies;
	const currencyCode =
		getCurrentCurrency(state) || currentCity?.country?.currency?.code;
	const host = getHost(state);
	const hsid = getSandboxID(state);
	const isBot = isBotfromStateUtils(state);
	const userGeoLocation = getUserGeoLocation(state);
	const locationCurrency = getLocationCurrency(state);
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
	const isFetchingBreakup = state.breakupStore.fetchingBreakup;
	const numberOfBookingTGIDs = (getBookingTgids(state) ?? []).length;
	const paxTypes = getAllPaxTypes(state);
	const isCheckoutFlowSDKEnabledForCard =
		hasCheckoutFlowSDKEnabledForCard(state);

	return {
		id,
		lang,
		location,
		params,
		supportedPaymentMethods,
		savedCards,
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
		currentCityPhoneNumber,
		host,
		userGeoLocation,
		isBot,
		selectedSeatsValidationDetails,
		productTags,
		locationCurrency,
		domainConfig,
		isPriceFetchInProgress,
		isReservationKeyFetchInProgress,
		checkoutMetadata,
		hsid,
		breakup,
		isFetchingBreakup,
		numberOfBookingTGIDs,
		paxTypes,
		isCheckoutFlowSDKEnabledForCard,
	};
};
