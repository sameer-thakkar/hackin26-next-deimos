import { fromJS } from 'immutable';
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
	CUSTOM_DIMENSIONS_KEYS,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import BookingUtils from 'Utils/bookingUtils';
import Analytics from 'Utils/analytics';
import { notify } from 'Utils/notify';
import SeatmapUtils from 'Utils/seatmapUtils';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';
import PaymentUtils from 'Utils/paymentUtils';
import { submitJpn } from './jpmiles';
import { enterMicroauthFlow } from './microauth';
import PaymentDetails from 'Models/AMBooking/paymentDetails';

/**
 * Returns onBookingSuccess function. See usage
 * @param dispatch
 * @param bookingRequest
 * @return function that returns a promise that resolves with the input json
 */
const createOnBookingSuccess = (dispatch, bookingRequest) => ({
	json,
	paymentInfo,
}) => {
	const { id, customerEmail: emailId } = bookingRequest;
	dispatch(decrementAPICount());
	dispatch(setBookButtonLock({ id, status: true }));
	dispatch(setBookingResponseData({ id, json }));
	dispatch(setBookingId({ id, json }));
	if (paymentInfo)
		Analytics.sendVariableToDataLayer({
			name: 'cardCountry',
			value: paymentInfo.get('country'),
		});
	if (json['3ds'] && json['3ds'].performRedirect) {
		const redirectUrl = json['3ds'].redirectUrl;
		window.location.replace(redirectUrl);
		return Promise.reject('3DS Verification');
	}
	if (json.risky) {
		enterMicroauthFlow({ dispatch, json, bookingRequest, paymentInfo, id });
		return Promise.reject(LogUtils.warn('Risky Payment'));
	}
	dispatch(madeBooking({ id, status: BOOKING_STATUS.SUCCESSFUL }));
	submitJpn(json.id, emailId);
	return Promise.resolve(json);
};

/**
 * Creates bookWithToken function that sends a booking request with the payment token
 *
 * paymentToken = {token, success, failure}
 * @param bookingRequest
 * @param isSeatmap
 */
const createBookWithToken = (bookingRequest, isSeatmap) => paymentToken => {
	const {
		pricing,
		booking,
		comment,
		paymentGateway,
		paymentCard,
	} = bookingRequest;
	const { cardNumber } = paymentCard;
	Analytics.sendVariableToDataLayer({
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
		? SeatmapUtils.getAMBooking
		: BookingUtils.getAMBooking;
	const bookingData = getAMBooking({
		pricing,
		booking,
		paymentInfo,
		comment,
		paymentGateway,
	});
	const request = getPostRequest(bookingData);
	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v1/itineraries/`, request)
		.then(response => response.json())
		.then(json => {
			if (paymentToken.success) paymentToken.success();
			return Promise.resolve({ json, paymentInfo });
		})
		.catch(err => {
			if (paymentToken.failure) {
				paymentToken.failure(err);
			}
			LogUtils.error(err);
			notify.showNetworkError(err);
			return Promise.reject(err);
		});
};

/**
 * Returns onBookingError function. See usage
 * @param dispatch
 * @param bookingRequest
 */
const createOnBookingError = (dispatch, bookingRequest) => err => {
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
	// Sending the Purchase event to GTM
	Analytics.trackOrderFailureAnalyticsEvent(bookingRequest, err);
	if (err) {
		LogUtils.error(err);
		notify.showNetworkError(err);
	}
	return Promise.reject(error);
};

/**
 * Sends the booking request to the server
 * @param bookingRequest
 * @param isSeatmap
 */
const sendBookingRequest = (bookingRequest, isSeatmap) => {
	const { booking } = bookingRequest;
	const breakup = getBreakup(booking);
	const finalPrice = getPricePayable(breakup);
	const bookWithToken = createBookWithToken(bookingRequest, isSeatmap);
	if (finalPrice === 0) {
		return bookWithToken({ token: '' });
	}
	return PaymentUtils.fetchPaymentToken(bookingRequest).then(bookWithToken);
};

/**
 * Common make booking function for seatmap and non seatmap bookings
 * @param bookingRequest
 * @param callback - function that is called on booking success
 * @param isSeatmap
 */
const commonMakeBooking = (bookingRequest, callback, isSeatmap) => dispatch => {
	const { id, booking } = bookingRequest;
	if (
		booking.getIn(['bookingResponse', 'status']) ===
		BOOKING_STATUS.SUCCESSFUL
	) {
		return Promise.reject(new Error('Duplicate booking'));
	}
	dispatch(makingBooking({ id }));
	dispatch(incrementAPICount());

	const onSuccess = createOnBookingSuccess(dispatch, bookingRequest);
	const onError = createOnBookingError(dispatch, bookingRequest);

	return sendBookingRequest(bookingRequest, isSeatmap)
		.then(onSuccess)
		.then(callback)
		.catch(onError)
		.catch(_err => {});
};

export const makeBooking = (bookingRequest, callback) =>
	commonMakeBooking(bookingRequest, callback, false);

export const makeSeatmapBooking = (bookingRequest, callback) =>
	commonMakeBooking(bookingRequest, callback, true);
