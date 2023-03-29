import { hasValidPax } from 'Utils/bookingFlowUtils';
import {
	storeDateSelection,
	storeTimeSelection,
	storeTourDateSelection,
	storeTourTimeSelection,
	write,
} from 'Utils/localStorageUtils';
import {
	changePageQuery,
	getSanitizedPaxQuery,
	getSanitizedTourPaxQuery,
	removePageQuery,
} from 'Utils/urlUtils';

import { ActionTypes } from 'Actions/actions';

import { DATA_SOURCE_TYPE, QUERY_PARAM } from 'Constants/constants';

export const resetBookingStore = ({ id }) => ({
	id: String(id),
	type: ActionTypes.RESET_BOOKING,
});

export const setBookingLang = ({ id, lang }) => ({
	id: String(id),
	lang,
	type: ActionTypes.SET_BOOKING_LANG,
});

export const setBookingVariantId = (
	{ id, variantId, defaultSelection },
	changeQuery = true,
) => {
	if (changeQuery && variantId) {
		changePageQuery({ [QUERY_PARAM.VARIANT_ID]: variantId }, false);
	}
	return {
		payload: {
			id: String(id),
			variantId,
			defaultSelection,
		},
		type: ActionTypes.SET_BOOKING_VARIANT_ID,
	};
};

export const setBookingDate = (
	{ id, date, isComparisonTable, defaultSelection },
	changeQuery = true,
) => {
	if (!defaultSelection) storeDateSelection(id, date);
	if (changeQuery && date && !isComparisonTable) {
		write('dateQuery', date);
		changePageQuery({ [QUERY_PARAM.DATE]: date }, false);
	}
	return {
		id: String(id),
		date,
		defaultSelection,
		type: ActionTypes.SET_BOOKING_DATE,
	};
};

export const setBookingTime = (
	{ id, time, isComparisonTable, defaultSelection },
	changeQuery = true,
) => {
	write('timeQuery', time);
	if (!defaultSelection) storeTimeSelection(id, time);
	if (changeQuery && time && !isComparisonTable) {
		changePageQuery({ [QUERY_PARAM.TIME]: time }, false);
	} else if (!time) {
		removePageQuery(QUERY_PARAM.TIME);
	}
	return {
		id: String(id),
		time,
		type: ActionTypes.SET_BOOKING_TIME,
		defaultSelection,
	};
};

export const setBookingTourId = (
	{ id, tourId, defaultSelection },
	changeQuery = true,
) => {
	if (changeQuery && tourId) {
		changePageQuery({ [QUERY_PARAM.TOUR_ID]: tourId }, false, true);
	}
	return {
		id: String(id),
		tourId,
		type: ActionTypes.SET_BOOKING_TOUR_ID,
		defaultSelection,
	};
};

export const setBookingPeople = (
	{ id, pricing, people },
	changeQuery = true,
) => {
	if (changeQuery && hasValidPax(people)) {
		changePageQuery(getSanitizedPaxQuery(people), false);
	}
	return {
		id: String(id),
		pricing,
		selectionMap: people.selectionMap,
		groupSize: people.groupSize,
		type: ActionTypes.SET_BOOKING_PEOPLE,
	};
};

export const setBookingSlot = ({
	id,
	tourId,
	time,
	pricing,
	people = null,
}) => ({
	id: String(id),
	tourId,
	time,
	pricing,
	people,
	type: ActionTypes.SET_BOOKING_SLOT,
});

export const setBookingUserFields = ({ id, tourId, time, pricing }) => ({
	id: String(id),
	tourId,
	time,
	pricing,
	type: ActionTypes.SET_BOOKING_USER_FIELDS,
});

export const setTourSlot = ({ id, tourId, time, pricing }) => ({
	id: String(id),
	tourId,
	time,
	pricing,
	type: ActionTypes.SET_TOUR_SLOT,
});

export const setTourDate = (
	{ id, date, tourId, defaultSelection },
	changeQuery = true,
) => {
	if (!defaultSelection) storeTourDateSelection(id, tourId, date);
	if (changeQuery && date) {
		const dateQueryParam = `${[QUERY_PARAM.DATE]}.${tourId}`;
		changePageQuery({ [dateQueryParam]: date }, false, false);
	}
	return {
		payload: {
			id: String(id),
			date,
			tourId: String(tourId),
		},
		type: ActionTypes.SET_TOUR_DATE,
	};
};

export const setTourTime = (
	{ id, time, tourId, defaultSelection },
	changeQuery = true,
) => {
	if (!defaultSelection) storeTourTimeSelection(id, tourId, time);
	if (changeQuery && time) {
		const timeQueryParam = `${[QUERY_PARAM.TIME]}.${tourId}`;
		changePageQuery({ [timeQueryParam]: time }, false, false);
	}
	return {
		payload: {
			id: String(id),
			time,
			tourId: String(tourId),
			defaultSelection,
		},
		type: ActionTypes.SET_TOUR_TIME,
	};
};

export const setTourPeople = (
	{ id, tourId, pricing, people },
	changeQuery = true,
) => {
	if (changeQuery && hasValidPax(people)) {
		changePageQuery(getSanitizedTourPaxQuery(people, tourId), false, false);
	}
	return {
		payload: {
			id: String(id),
			tourId: String(tourId),
			pricing,
			selectionMap: people.selectionMap,
			groupSize: people.groupSize,
		},
		type: ActionTypes.SET_TOUR_PEOPLE,
	};
};

export const setBookingSeatMap = ({ id, seatMapInfo, pricing }) => ({
	id: String(id),
	seatMapInfo,
	pricing,
	type: ActionTypes.SET_BOOKING_SEATMAP,
});

export const setBookingStage = ({ id, stage }) => ({
	id: String(id),
	stage,
	type: ActionTypes.SET_BOOKING_STAGE,
});

export const setTourOrdering = ({ id, tourOrdering }) => ({
	id: String(id),
	tourOrdering,
	type: ActionTypes.SET_TOUR_ORDERING,
});

export const setItineraryComment = ({ id, comment }) => ({
	id: String(id),
	comment,
	type: ActionTypes.SET_BOOKING_ITINERARY_COMMENT,
});

export const requestSeatingSVG = id => ({
	id: String(id),
	type: ActionTypes.REQUEST_SEATING_SVG,
});

export const receiveSeatingSVG = ({
	id,
	svg,
	dataSource = DATA_SOURCE_TYPE.API,
}) => ({
	id: String(id),
	svg,
	dataSource,
	type: ActionTypes.RECEIVE_SEATING_SVG,
});

export const setPromoCode = ({ id, promoCode }) => ({
	id: String(id),
	promoCode,
	type: ActionTypes.SET_PROMO_CODE,
});

export const applyPromoCode = ({ id }) => ({
	id: String(id),
	type: ActionTypes.APPLY_PROMO_CODE,
});

export const setAutoAppliedCoupon = ({ id, couponCode }) => ({
	id: String(id),
	couponCode,
	type: ActionTypes.SET_AUTO_APPLIED_COUPON,
});

export const makingBooking = ({ id }) => ({
	id: String(id),
	type: ActionTypes.MAKING_BOOKING,
});

export const madeBooking = ({ id, status }) => ({
	id: String(id),
	status,
	type: ActionTypes.MADE_BOOKING,
});

export const setExtraInformation = flag => ({
	flag,
	type: ActionTypes.SET_EXTRA_INFORMATION_FLAG,
});

export const setUserNameComplete = userName => ({
	userName,
	type: ActionTypes.SET_USER_NAME_COMPLETE,
});

export const setCardHolderName = cardHolderName => ({
	cardHolderName,
	type: ActionTypes.SET_CARD_HOLDER_NAME,
});

export const setCardNumber = cardNumber => ({
	cardNumber,
	type: ActionTypes.SET_CARD_NUMBER,
});

export const setCardMonthExpiry = month => ({
	month,
	type: ActionTypes.SET_CARD_MONTH_EXPIRY,
});

export const setCardYearExpiry = year => ({
	year,
	type: ActionTypes.SET_CARD_YEAR_EXPIRY,
});

export const setCardCVV = cvv => ({
	cvv,
	type: ActionTypes.SET_CARD_CVV,
});

export const setCardAddress = (key, val) => ({
	key,
	val,
	type: ActionTypes.SET_CARD_ADDRESS,
});

export const setCardDetails = (id, paymentCardDetails) => ({
	id: String(id),
	paymentCardDetails,
	type: ActionTypes.SET_CARD_DETAILS,
});

export const setUserDetails = (id, userDetails) => ({
	id: String(id),
	userDetails,
	type: ActionTypes.SET_USER_DETAILS,
});

export const setTourUserDetails = (id, tourId, userDetails) => ({
	id: String(id),
	tourId,
	userDetails,
	type: ActionTypes.SET_TOUR_USER_DETAILS,
});

export const setCountyDialCode = (id, code) => ({
	id: String(id),
	code,
	type: ActionTypes.SET_COUNTRY_DIAL_CODE,
});

export const setUserFieldValues = ({ id, userFieldValues }) => ({
	id: String(id),
	userFieldValues,
	type: ActionTypes.SET_USER_FIELD_VALUES,
});

export const setTourUserFieldValues = ({ id, tourId, userFieldValues }) => ({
	id: String(id),
	tourId,
	userFieldValues,
	type: ActionTypes.SET_TOUR_USER_FIELD_VALUES,
});

export const setBookingResponseData = ({ id, json }) => ({
	id: String(id),
	bookingResponse: json,
	type: ActionTypes.SET_BOOKING_RESPONSE_DATA,
});

export const setBookingId = ({ id, json }) => ({
	id: String(id),
	bookingResponse: json,
	type: ActionTypes.SET_BOOKING_ID,
});

export const setBookButtonLock = ({ id, status }) => ({
	id: String(id),
	status,
	type: ActionTypes.SET_BOOK_BUTTON_LOCK,
});

export const setPaymentError = ({ id, error }) => ({
	payload: {
		id: String(id),
		error,
	},
	type: ActionTypes.SET_PAYMENT_ERROR,
});

export const setFingerprintVisitorDetails = ({ id, details }) => ({
	payload: {
		id: String(id),
		details,
	},
	type: ActionTypes.SET_FINGERPRINT_DETAILS,
});

export const setItineraryDetails = ({ id, itineraryDetails }) => ({
	id: String(id),
	itineraryDetails,
	type: ActionTypes.SET_ITINERARY_DETAILS,
});

export const setInstantCheckoutType = ({ id }) => ({
	id: String(id),
	type: ActionTypes.SET_INSTANT_CHECKOUT_TYPE,
});
