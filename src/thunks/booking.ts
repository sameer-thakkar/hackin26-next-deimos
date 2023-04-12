import React from 'react';
import { destroyCookie, parseCookies } from 'nookies';

import { notify } from 'Components/common/notify';

import {
	sendVariableToDataLayer,
	trackEvent,
	trackOrderFailure,
} from 'Utils/analytics';
import {
	getBookingData,
	getVariantBookingRequest,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import {
	error as errorfromLogUtils,
	logClientMessages,
	warn,
} from 'Utils/logUtils';
import { fetchPaymentToken } from 'Utils/paymentUtils';
import { UNKNOWN } from 'Utils/resolveResponse';
import {
	getCurrentCityTimeZone,
	getOriginalPricingObject,
	getSandboxID,
	getUser,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	bookingRequiresUserAction,
	madeBooking,
	makingBooking,
	setBookButtonLock,
	setBookingId,
	setBookingResponseData,
	setExtraInformation,
	setPaymentError,
} from 'Actions/booking';
import { fetchedBreakup } from 'Actions/breakup';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_API_FLOW_EVENTS,
	BOOKING_STATUS,
	COOKIE,
	CUSTOM_HEADER,
	ERROR_MESSAGES,
	IMPACT_AFFILIATE_CODE,
	PAYMENT_METHOD,
	QUERY_PARAM,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';

import { enterMicroauthFlow } from './microauth';

/**
 * Returns onBookingSuccess function. See usage
 * @param bookingRequest
 */
const createOnBookingSuccess =
	(bookingRequest: any) =>
	(dispatch: any) =>
	({ json, paymentInfo }: any) => {
		const { id } = bookingRequest;
		dispatch(decrementAPICount());
		dispatch(setBookButtonLock({ id, status: true }));
		dispatch(setBookingResponseData({ id, json }));
		dispatch(setBookingId({ id, json }));
		if (paymentInfo)
			sendVariableToDataLayer({
				name: 'cardCountry',
				value: paymentInfo?.country,
			});
		const performRedirect = json.redirect?.performRedirect;
		if (performRedirect) {
			window.location.replace(json.redirect.redirectUrl);
			return Promise.reject(
				`Redirect Type: ${json.redirect.redirectType}`,
			);
		}
		if (json.risky) {
			enterMicroauthFlow({ dispatch, json, bookingRequest, id });
			return Promise.reject(warn('Risky Payment'));
		}
		dispatch(madeBooking({ id, status: BOOKING_STATUS.SUCCESSFUL }));
		return Promise.resolve(json);
	};

/**
 * Returns onBookingError function. See usage
 * @param bookingRequest
 * @param paymentToken
 */
const createOnBookingError =
	(bookingRequest: any, paymentToken: any) =>
	(dispatch: React.Dispatch<any>) =>
	(err: any) => {
		if (err && paymentToken.failure) {
			paymentToken.failure(err);
		}
		const error = new Error((err && err.message) || 'Unknown error');
		const { id, paymentMethod } = bookingRequest;
		Object.assign(error, err);
		if ((error as any).code === 'CAL-0216') {
			error.message =
				'Your Card was declined. Please provide additional information.';
			dispatch(setExtraInformation(true));
		} else if ((error as any).code === 'CAL-0120') {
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

			if (paymentMethod !== PAYMENT_METHOD.APPLE_PAY) {
				dispatch(
					setPaymentError({
						id,
						error: {
							message:
								err.localisedMessage || err.message || UNKNOWN,
							code: err.code,
						},
					}),
				);
				// Send Analytics Events in case of API Failure
				const { message, code } = err;
				trackEvent({
					eventName: 'Error Viewed',
					'Error Code': code,
					'Error Message': message,
				});
			} else {
				notify.showNetworkError(err);
			}
		}
		return Promise.reject(error);
	};

/**
 * Creates bookWithToken function that sends a booking request with the payment token
 *
 * paymentToken = {token, success, failure}
 * @param bookingRequest
 */
const createBookWithToken =
	(bookingRequest: {
		pricing: any;
		booking: any;
		comment: any;
		paymentGateway: any;
		paymentCard: any;
		paymentMethod: any;
		externalPaymentSourceInfo: any;
		subscriptions: any;
		product: any;
	}) =>
	(dispatch: any, getState: any) =>
	(paymentToken: {
		country: any;
		token: any;
		cardHolderName: any;
		success: () => void;
	}) => {
		const {
			pricing,
			booking,
			comment,
			paymentGateway,
			paymentCard,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
			product,
		} = bookingRequest;
		const { cardNumber } = paymentCard;
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.CARD_ORIGIN_COUNTRY,
			value: paymentToken.country,
		});
		const paymentInfo = {
			token: paymentToken.token,
			country: paymentToken.country,
			cardHolderName: paymentToken.cardHolderName,
			cardFirst6: cardNumber.substr(0, 6),
			cardFirst8: cardNumber.substr(0, 8),
			cardLast4: cardNumber.substr(cardNumber.length - 4),
		};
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
		let affiliatePublicKey = cookies[COOKIE.AFFILIATE_CODE];
		const travelPayoutsSubID = cookies[COOKIE.TRAVELPAYOUTS_SUB_ID];

		// This cookie is used to track affiliate conversions through Impact.com.
		const impactClickId = cookies[COOKIE.IMPACT_CLICK_ID];

		let affiliateMetadata = affiliateUTMInfo;

		if (travelPayoutsSubID && affiliateUTMInfo) {
			affiliateMetadata = affiliateUTMInfo.concat(
				`&sub_id=${travelPayoutsSubID}`,
			);
		}
		if (impactClickId) {
			if (!affiliatePublicKey) {
				affiliatePublicKey = IMPACT_AFFILIATE_CODE;
			}
			const impactParam = `${QUERY_PARAM.IMPACT_CLICK_ID}=${impactClickId}`;
			affiliateMetadata = affiliateUTMInfo
				? affiliateUTMInfo.concat(`&${impactParam}`)
				: impactParam;
		}

		const bookingData = getBookingData({
			pricing: finalPricing,
			booking: finalBooking,
			paymentInfo,
			comment,
			affiliateMetadata,
			paymentGateway,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
			product,
		});

		const headers = affiliatePublicKey
			? {
					[CUSTOM_HEADER.AFFILIATE_CODE]: affiliatePublicKey,
			  }
			: null;

		// @ts-expect-error TS(2345): Argument of type '{ [x: string]: string; } | null'... Remove this comment to see the full error message
		const request = getPostRequest(bookingData, headers);
		return fetch(`${getApiBaseUrl()}/api/v5/booking`, request)
			.then(response => response.json())
			.then(json => {
				if (paymentToken.success) paymentToken.success();

				// Attribute conversion to impact for the first successful booking
				if (impactClickId) {
					destroyCookie(null, COOKIE.IMPACT_CLICK_ID, {
						path: '/',
					});
				}

				return Promise.resolve({ json, paymentInfo });
			})
			.catch(
				dispatch(createOnBookingError(bookingRequest, paymentToken)),
			);
	};

/**
 * Sends the booking request to the server
 * @param bookingRequest
 */
const sendBookingRequest = (bookingRequest: any) => (dispatch: any) => {
	const { booking, paymentMethod } = bookingRequest;
	const breakup = getBreakupObject(booking);
	const finalPrice = getPricePayable(breakup);
	const bookWithToken = dispatch(createBookWithToken(bookingRequest));
	if (paymentMethod !== PAYMENT_METHOD.CARD || finalPrice === 0) {
		return bookWithToken({ token: '' });
	}
	return fetchPaymentToken(bookingRequest)
		.then(bookWithToken)
		.catch(error => {
			dispatch(
				madeBooking({ id: booking.id, status: BOOKING_STATUS.ERROR }),
			);
			dispatch(
				setPaymentError({
					id: booking.id,
					error: {
						message: error.localisedMessage || error.message,
						code: error.code,
					},
				}),
			);
		});
};

/**
 * Common make booking function for seatmap and non seatmap bookings
 * @param bookingRequest
 * @param successCallback - function that is called on booking success
 * @param failureCallback - function that is called on booking failure
 */
const commonMakeBooking =
	// @ts-expect-error TS(7006): Parameter 'bookingRequest' implicitly has an 'any'... Remove this comment to see the full error message


		(bookingRequest, successCallback, failureCallback) =>
		(dispatch: any, getState: any) => {
			const { id, booking } = bookingRequest;
			if (
				booking?.bookingResponse?.status === BOOKING_STATUS.SUCCESSFUL
			) {
				return Promise.reject(new Error('Duplicate booking'));
			}
			dispatch(makingBooking({ id }));
			dispatch(incrementAPICount());
			return dispatch(sendBookingRequest(bookingRequest))
				.then(dispatch(createOnBookingSuccess(bookingRequest)))
				.then(successCallback)
				.catch((e: any) => {
					if (failureCallback) failureCallback();
					logClientMessages(BOOKING_API_FLOW_EVENTS.FAILURE, {
						tgid: id,
						hsid: getSandboxID(getState()),
						user: getUser(getState()),
						exception: JSON.stringify(e),
					});
				});
		};

export const makeBooking = (
	bookingRequest: any,
	successCallback: any,
	failureCallback: any,
) => commonMakeBooking(bookingRequest, successCallback, failureCallback);

export const makeSeatmapBooking = (
	bookingRequest: any,
	successCallback: any,
	failureCallback: any,
) => commonMakeBooking(bookingRequest, successCallback, failureCallback);

export const validateBookingLivePriceBreakup =
	({ booking, pricing, product }: any) =>
	(dispatch: any, getState: any) => {
		const timestamp = new Date().getTime();
		const { id } = product;
		const {
			promoObject: { promoCode },
			selectedVariantId,
		} = booking;
		const { priceBreakup } = getBreakupObject(booking);
		const variantBookingRequest = getVariantBookingRequest({
			booking,
			comment: null,
			pricing,
			product,
		});

		// Disables Confirm & Pay CTA
		dispatch(makingBooking({ id }));
		const request = getPostRequest({
			variantBookingRequestList: [variantBookingRequest],
			priceBreakup,
			couponCode: promoCode || '',
		});

		return fetch(
			`${getApiBaseUrl()}/api/v5/booking/validate-price/`,
			request,
		)
			.then(res => res.json())
			.then(livePriceResponse => {
				const { priceDelta, breakup } = livePriceResponse;
				// Update breakup only if there's change in price.
				if (priceDelta !== 0) {
					dispatch(bookingRequiresUserAction({ id }));
					dispatch(
						fetchedBreakup({
							couponCode: promoCode,
							id,
							json: { ...breakup, priceDelta },
							selectedVariantId,
							timestamp,
						}),
					);
				}

				return livePriceResponse;
			})
			.catch(e => {
				logClientMessages(ERROR_MESSAGES.LIVE_PRICE_CHECK_FAILED, {
					tgid: id,
					hsid: getSandboxID(getState()),
					user: getUser(getState()),
					exception: JSON.stringify(e),
				});
				return {};
			});
	};
