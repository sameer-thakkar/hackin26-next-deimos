import { fromJS } from 'immutable';
import { parseCookies } from 'nookies';
import * as Sentry from '@sentry/browser';
import {
	madeBooking,
	makingBooking,
	setBookButtonLock,
	setBookingId,
	setBookingResponseData,
	setExtraInformation,
} from 'Actions/booking';
import { getPostRequest } from 'Utils/fetchUtils';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import {
	BOOKING_STATUS,
	COOKIE,
	CUSTOM_DIMENSIONS_KEYS,
	CUSTOM_HEADER,
	PAYMENT_METHOD,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
	BOOKING_API_FLOW_EVENTS,
} from 'Constants/constants';
import fetch from 'Utils/fetchWrapper';
import { error as errorfromLogUtils, warn } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import {
	getAMBooking as getAMBookingfromBookingUtils,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import { sendVariableToDataLayer, trackOrderFailure } from 'Utils/analytics';
import { notify } from 'Components/common/notify';
import { getAMBooking as getAMBookingfromSeatmapUtils } from 'Utils/seatmapUtils';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';
import { fetchPaymentToken } from 'Utils/paymentUtils';
import { submitJpn } from './jpmiles';
import { enterMicroauthFlow } from './microauth';
import PaymentDetails from 'Models/AMBooking/paymentDetails';
import {
	getCurrentCityTimeZone,
	getOriginalPricingObject,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
	getSandboxID,
	getUser,
} from 'Utils/stateUtils';
import { initSentry } from 'Utils/sentryUtils';

/**
 * Returns onBookingSuccess function. See usage
 * @param bookingRequest
 */
const createOnBookingSuccess = bookingRequest => dispatch => ({
	json,
	paymentInfo,
}) => {
	const { id, customerEmail: emailId } = bookingRequest;
	dispatch(decrementAPICount());
	dispatch(setBookButtonLock({ id, status: true }));
	dispatch(setBookingResponseData({ id, json }));
	dispatch(setBookingId({ id, json }));
	if (paymentInfo)
		sendVariableToDataLayer({
			name: 'cardCountry',
			value: paymentInfo.get('country'),
		});
	const performRedirect = json.redirect?.performRedirect;
	if (performRedirect) {
		window.location.replace(json.redirect.redirectUrl);
		return Promise.reject(`Redirect Type: ${json.redirect.redirectType}`);
	}
	if (json.risky) {
		enterMicroauthFlow({ dispatch, json, bookingRequest, id });
		return Promise.reject(warn('Risky Payment'));
	}
	dispatch(madeBooking({ id, status: BOOKING_STATUS.SUCCESSFUL }));
	submitJpn(json.id, emailId);
	return Promise.resolve(json);
};

/**
 * Returns onBookingError function. See usage
 * @param bookingRequest
 * @param paymentToken
 */
const createOnBookingError = (
	bookingRequest,
	paymentToken,
) => dispatch => err => {
	if (err && paymentToken.failure) {
		paymentToken.failure(err);
	}
	const error = new Error((err && err.message) || 'Unknown error');
	const { id } = bookingRequest;
	Object.assign(error, err);
	if (error.code === 'CAL-0216') {
		error.message =
			'Your Card was declined. Please provide additional information.';
		dispatch(setExtraInformation(true));
	} else if (error.code === 'CAL-0120') {
		dispatch(
			setThunkErrorByCategory(
				THUNK_ERROR_TYPES.CHECKOUT_PAGE,
				THUNK_ERROR_CODES.INVENTORY_EXPIRED,
			),
		);
	} else if (!err) {
		dispatch(
			setThunkErrorByCategory(
				THUNK_ERROR_TYPES.CHECKOUT_PAGE,
				THUNK_ERROR_CODES.INVALID_CARD_DETAILS,
			),
		);
	}
	dispatch(decrementAPICount());
	dispatch(setBookButtonLock({ id, status: false }));
	dispatch(madeBooking({ id, status: BOOKING_STATUS.ERROR }));
	trackOrderFailure(bookingRequest, err);
	if (err) {
		errorfromLogUtils(err);
		notify.showNetworkError(err);
	}
	return Promise.reject(error);
};

/**
 * Creates bookWithToken function that sends a booking request with the payment token
 *
 * paymentToken = {token, success, failure}
 * @param bookingRequest
 * @param isSeatmap
 */
const createBookWithToken = (bookingRequest, isSeatmap) => (
	dispatch,
	getState,
) => paymentToken => {
	const {
		pricing,
		booking,
		comment,
		paymentGatewayCode,
		paymentCard,
		paymentMethod,
		externalPaymentSourceInfo,
	} = bookingRequest;
	const { cardNumber } = paymentCard;
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CARD_ORIGIN_COUNTRY,
		value: paymentToken.country,
	});
	const paymentInfo = new PaymentDetails(
		fromJS({
			token: paymentToken.token,
			country: paymentToken.country,
			cardHolderName: paymentToken.cardHolderName,
			cardFirst6: cardNumber.substr(0, 6),
			cardFirst8: cardNumber.substr(0, 8),
			cardLast4: cardNumber.substr(cardNumber.length - 4),
		}),
	);
	const getAMBooking = isSeatmap
		? getAMBookingfromSeatmapUtils
		: getAMBookingfromBookingUtils;
	const isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
		getState(),
	);
	const targetTimezone = getCurrentCityTimeZone(getState());
	const { id } = booking;
	const finalPricing = isDigitalExperienceCity
		? getOriginalPricingObject(getState(), id)
		: pricing;
	const finalBooking = isDigitalExperienceCity
		? updateBookingDateTimezone({
				booking,
				targetTimezone,
		  })
		: booking;

	const cookies = parseCookies();
	const affiliateUTMInfo = cookies[COOKIE.AFFILIATE_UTM_INFO];
	const affiliatePublicKey = cookies[COOKIE.AFFILIATE_CODE];
	const travelPayoutsSubID = cookies[COOKIE.TRAVELPAYOUTS_SUB_ID];
	let affiliateMetadata = affiliateUTMInfo;

	if (travelPayoutsSubID && affiliateUTMInfo) {
		affiliateMetadata = affiliateUTMInfo.concat(
			`&sub_id=${travelPayoutsSubID}`,
		);
	}

	const bookingData = getAMBooking({
		pricing: finalPricing,
		booking: finalBooking,
		paymentInfo,
		comment,
		affiliateMetadata,
		paymentGatewayCode,
		paymentMethod,
		externalPaymentSourceInfo,
	});

	const headers = affiliatePublicKey
		? {
				[CUSTOM_HEADER.AFFILIATE_CODE]: affiliatePublicKey,
		  }
		: null;

	const request = getPostRequest(bookingData, headers);
	return fetch(`${getApiBaseUrl()}/api/v1/itineraries/`, request)
		.then(response => response.json())
		.then(json => {
			if (paymentToken.success) paymentToken.success();
			return Promise.resolve({ json, paymentInfo });
		})
		.catch(dispatch(createOnBookingError(bookingRequest, paymentToken)));
};

/**
 * Sends the booking request to the server
 * @param bookingRequest
 * @param isSeatmap
 */
const sendBookingRequest = (bookingRequest, isSeatmap) => dispatch => {
	const { booking, paymentMethod } = bookingRequest;
	const breakup = getBreakup(booking);
	const finalPrice = getPricePayable(breakup);
	const bookWithToken = dispatch(
		createBookWithToken(bookingRequest, isSeatmap),
	);
	if (paymentMethod !== PAYMENT_METHOD.CARD || finalPrice === 0) {
		return bookWithToken({ token: '' });
	}
	return fetchPaymentToken(bookingRequest).then(bookWithToken);
};

/**
 * Common make booking function for seatmap and non seatmap bookings
 * @param bookingRequest
 * @param callback - function that is called on booking success
 * @param isSeatmap
 */
const commonMakeBooking = (bookingRequest, callback, isSeatmap) => (
	dispatch,
	getState,
) => {
	const { id, booking } = bookingRequest;
	initSentry();
	if (
		booking.getIn(['bookingResponse', 'status']) ===
		BOOKING_STATUS.SUCCESSFUL
	) {
		return Promise.reject(new Error('Duplicate booking'));
	}
	dispatch(makingBooking({ id }));
	dispatch(incrementAPICount());
	return dispatch(sendBookingRequest(bookingRequest, isSeatmap))
		.then(dispatch(createOnBookingSuccess(bookingRequest)))
		.then(callback)
		.catch(e => {
			Sentry.captureMessage(BOOKING_API_FLOW_EVENTS.FAILURE, {
				extra: {
					tgid: id,
					hsid: getSandboxID(getState()),
					user: getUser(getState()),
					exception: JSON.stringify(e),
				},
			});
		});
};

export const makeBooking = (bookingRequest, callback) =>
	commonMakeBooking(bookingRequest, callback, false);

export const makeSeatmapBooking = (bookingRequest, callback) =>
	commonMakeBooking(bookingRequest, callback, true);
