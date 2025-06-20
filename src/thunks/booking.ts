import type React from 'react';
import Cookies from 'js-cookie';
import { destroyCookie, parseCookies } from 'nookies';

import { notify } from 'Components/common/notify';
import type { TPaymentCard } from 'Components/common/paymentFields/interface';

import {
	sendVariableToDataLayer,
	trackEvent,
	trackOrderFailure,
} from 'Utils/analytics';
import { bookingFlowReplace } from 'Utils/bookingFlowUtils';
import { getBookingData, getVariantBookingRequest } from 'Utils/bookingUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { isNonEmptyObject } from 'Utils/gen';
import { error as logError } from 'Utils/logUtils';
import {
	enableCheckoutTokenization,
	fetchPaymentToken,
	getPaymentMethodInfo,
	handleChargeAction,
	isPartOfPaymentRetryExperiment,
	shouldAllowPaymentRetry,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getBreakup,
	getCurrentLanguageCode,
	getProductFeatureFlags,
	getSandboxID,
	getSupportedPaymentMethods,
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
import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';
import {
	BOOKING_API_FLOW_EVENTS,
	BOOKING_FLOW_STAGE,
	BOOKING_STATUS,
	COOKIE,
	CUSTOM_HEADER,
	ERROR_MESSAGES,
	IMPACT_AFFILIATE_CODE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAYMENT_METHOD,
	QUERY_PARAM,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

export interface TExternalPaymentSourceInfo {
	bic: string;
	tokenizedCvv?: string;
}

export interface TBookingRequest {
	id: number;
	booking: any;
	comment?: string;
	paymentGateway: string;
	paymentGatewayType: TPaymentGatewayType;
	paymentCard: TPaymentCard;
	paymentMethod: TPaymentMethod;
	externalPaymentSourceInfo: TExternalPaymentSourceInfo | null;
	subscriptions: { whatsApp: boolean };
	product: any;
	securityParam: {
		recaptchaToken: string;
	} | null;
	savedCardId?: string;
}

interface IPaymentToken {
	issuer_country: string;
	token: string;
	name: string;
	success: () => void;
	bin: string;
	last4: string;
}

const handlePostBooking =
	({
		bookingRequest,
		json,
		paymentInfo,
	}: {
		bookingRequest: TBookingRequest;
		json: any;
		paymentInfo: any;
	}) =>
	(dispatch: any) => {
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
		const { chargeAction } = json;
		if (chargeAction) {
			if (
				bookingRequest?.paymentMethod === PAYMENT_METHOD.PAYPAL &&
				chargeAction?.actionType === 'CONTEXT'
			) {
				return Promise.resolve(json);
			}

			handleChargeAction({ bookingRequest, chargeAction });

			return Promise.reject(`Redirect Type: ${chargeAction.actionType}`);
		}

		dispatch(madeBooking({ id, status: BOOKING_STATUS.SUCCESSFUL }));

		return Promise.resolve(json);
	};

export const handleBookingError =
	({ err, bookingRequest }: { err: any; bookingRequest: TBookingRequest }) =>
	(dispatch: React.Dispatch<any>, getState: () => any) => {
		const error = new Error((err && err.message) || 'Unknown error');
		const { id, paymentMethod } = bookingRequest;

		const state = getState();

		enableCheckoutTokenization(bookingRequest);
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
		trackOrderFailure(bookingRequest, getBreakup(state), err);
		if (err) {
			logError(err);
			const { metadata, code, localisedMessage, message } = err;
			const { redirectFlowType, publicItineraryId } = metadata ?? {};
			const isRedirectFlowType =
				redirectFlowType === BOOKING_STATUS.RETRY && publicItineraryId;

			// track event
			if (isRedirectFlowType && isPartOfPaymentRetryExperiment(id)) {
				getABTestingVariantBySandboxId(
					PlatformUtils.isDesktop()
						? EXPERIMENT_NAMES.PAYMENT_RETRY_EXPERIMENT_DWEB
						: EXPERIMENT_NAMES.PAYMENT_RETRY_EXPERIMENT_MWEB,
					getSandboxID(state),
					false,
					{
						'Payment Response Code': code,
						'Payment Response Message': localisedMessage || message,
					},
				);
			}

			if (isRedirectFlowType && shouldAllowPaymentRetry(getState(), id)) {
				Cookies.remove(COOKIE.RETRY_PAYMENT);
				Cookies.set(COOKIE.RETRY_PAYMENT, publicItineraryId);
				if (err.localisedMessage || err.message) {
					Cookies.set(
						COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE,
						err.localisedMessage || err.message,
					);
				} else {
					Cookies.remove(COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE);
				}
				if (!window?.location.href.includes('/retry-payment')) {
					Cookies.set(
						COOKIE.RETRY_PAYMENT_FAILURE_URL,
						window?.location.href,
					);
				}
				return bookingFlowReplace({
					lang: getCurrentLanguageCode(getState()),
					stage: BOOKING_FLOW_STAGE.RETRY_PAYMENT,
					key: publicItineraryId,
				});
			}

			if (paymentMethod !== PAYMENT_METHOD.APPLE_PAY) {
				dispatch(
					setPaymentError({
						id,
						error: {
							message:
								err.localisedMessage ||
								err.message ||
								strings.FAILED_PAYMENT_RETRY,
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

			const errorDetails = {
				...(error instanceof TypeError
					? {
							type: 'Network error',
							message:
								err.localisedMessage ||
								err.message ||
								strings.FAILED_PAYMENT_RETRY,
					  }
					: error),
			};

			sendCoralogixLog({
				title: 'Booking API Error Message',
				severity: LOG_LEVELS.ERROR as any,
				id: String(id),
				metaData: errorDetails,
				methodName: 'handleBookingError',
				category: LOG_CATEGORIES.API_ERROR,
			});
		}
		return Promise.reject(error);
	};

const getAffiliateData = () => {
	const cookies = parseCookies();
	const affiliateUTMInfo = cookies[COOKIE.AFFILIATE_UTM_INFO];
	let affiliatePublicKey = cookies[COOKIE.AFFILIATE_CODE];
	const partnerTraceID = cookies[COOKIE.PARTNER_TRACE_ID];
	const travelPayoutsSubID = cookies[COOKIE.TRAVELPAYOUTS_SUB_ID];

	// This cookie is used to track affiliate conversions through Impact.com.
	const impactClickId = cookies[COOKIE.IMPACT_CLICK_ID];

	let affiliateMetadata = affiliateUTMInfo;

	if (travelPayoutsSubID && affiliateUTMInfo) {
		affiliateMetadata = affiliateUTMInfo.concat(
			`&sub_id=${travelPayoutsSubID}`,
		);
	}

	if (partnerTraceID) {
		affiliateMetadata = affiliateUTMInfo.concat(
			`&partner_trace_id=${partnerTraceID}`,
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
	return {
		affiliateMetadata,
		affiliatePublicKey,
		impactClickId,
		partnerTraceID,
	};
};

const createBooking =
	({
		bookingRequest,
		paymentToken,
	}: {
		bookingRequest: TBookingRequest;
		paymentToken?: IPaymentToken;
	}) =>
	(dispatch: any, getState: any) => {
		const {
			id: tgid,
			product,
			comment,
			booking,
			paymentGateway,
			paymentCard,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
			securityParam,
			savedCardId,
		} = bookingRequest;
		const {
			cardHolderName,
			cardLast4,
			cardFirst6,
			encryptedCardDetails,
			saveCardCheckboxState,
		} = paymentCard;

		if (paymentToken) {
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.CARD_ORIGIN_COUNTRY,
				value: paymentToken.issuer_country,
			});
		}
		const paymentInfo = {
			cardHolderName: paymentToken?.name || cardHolderName,
			cardFirst6: paymentToken?.bin || cardFirst6,
			cardLast4: paymentToken?.last4 || cardLast4,
			...(isNonEmptyObject(encryptedCardDetails) && {
				encryptedCardDetails,
			}),
			...(paymentToken && { token: paymentToken.token }),
			...(paymentToken && { country: paymentToken.issuer_country }),
			...(paymentCard.saveCardCheckboxState && {
				saveCard: saveCardCheckboxState,
			}),
		};
		const {
			affiliateMetadata,
			affiliatePublicKey,
			impactClickId,
			partnerTraceID,
		} = getAffiliateData();

		const state = getState();
		const shouldAllowPaymentRetryRedirect = shouldAllowPaymentRetry(
			state,
			tgid,
		);
		const supportedPaymentMethods = getSupportedPaymentMethods(state);
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod,
		});

		const bookingData = getBookingData({
			product,
			pricingMap: state.pricingStore.byProductId,
			bookings: state.bookings,
			breakup: getBreakupObject(state),
			paymentInfo,
			comment,
			affiliateMetadata,
			paymentGateway,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
			securityParam,
			shouldAllowPaymentRetryRedirect,
			paymentGatewayType: paymentMethodInfo?.paymentGatewayType,
			...(savedCardId && { savedCardId }),
		});

		const reqHeaders = {
			...(affiliatePublicKey && {
				[CUSTOM_HEADER.AFFILIATE_CODE]: affiliatePublicKey,
			}),
			...(partnerTraceID && {
				[CUSTOM_HEADER.PARTNER_TRACE_ID]: partnerTraceID,
			}),
			[CUSTOM_HEADER.ORIGIN]: window.location.origin,
			[CUSTOM_HEADER.FINGERPRINT]:
				booking?.fingerprintVisitorDetails?.sealedResult ?? '',
			[CUSTOM_HEADER.TGID]: tgid ?? '',
		};

		const baseRequest = getPostRequest(bookingData, reqHeaders);
		const request = getBaseRequestOptions(getState(), baseRequest);

		return fetch(`${getApiBaseUrl()}/api/v5/booking`, request)
			.then((response: Response) => response.json())
			.then(json => {
				// Attribute conversion to impact for the first successful booking
				if (impactClickId) {
					destroyCookie(null, COOKIE.IMPACT_CLICK_ID, {
						path: '/',
					});
				}

				return Promise.resolve({ json, paymentInfo });
			})
			.catch((err: unknown) =>
				dispatch(handleBookingError({ err, bookingRequest })),
			);
	};

/**
 * Sends the booking request to the server
 * @param bookingRequest
 */
const sendBookingRequest =
	(bookingRequest: TBookingRequest) =>
	(dispatch: any, getState: () => any) => {
		const { booking, paymentMethod, savedCardId } = bookingRequest;
		const breakup = getState().breakupStore.breakupResponse;
		const finalPrice = getPricePayable(breakup);

		const isUsingSavedCard =
			!!savedCardId && paymentMethod === PAYMENT_METHOD.CARD;

		if (
			paymentMethod !== PAYMENT_METHOD.CARD ||
			finalPrice === 0 ||
			isUsingSavedCard
		) {
			return dispatch(createBooking({ bookingRequest }));
		}

		return fetchPaymentToken(bookingRequest)
			.then((paymentToken: any) =>
				dispatch(createBooking({ bookingRequest, paymentToken })),
			)
			.catch(
				(error: { localisedMessage: any; message: any; code: any }) => {
					dispatch(
						madeBooking({
							id: booking.id,
							status: BOOKING_STATUS.ERROR,
						}),
					);
					dispatch(
						setPaymentError({
							id: booking.id,
							error: {
								message:
									error.localisedMessage || error.message,
								code: error.code,
							},
						}),
					);
					sendCoralogixLog({
						title: 'Fetch Payment Token Failure Error Message',
						severity: LOG_LEVELS.ERROR as any,
						id: String(booking.id),
						metaData: {
							message: error.localisedMessage || error.message,
						},
						methodName: 'sendBookingRequest',
					});
				},
			);
	};

export const makeBooking =
	({
		bookingRequest,
		successCallback,
		failureCallback,
	}: {
		bookingRequest: TBookingRequest;
		successCallback: (...args: any[]) => any;
		failureCallback: (...args: any[]) => any;
	}) =>
	(dispatch: any) => {
		const { id, booking } = bookingRequest;
		if (booking?.bookingResponse?.status === BOOKING_STATUS.SUCCESSFUL) {
			return Promise.reject(new Error('Duplicate booking'));
		}
		dispatch(makingBooking({ id }));
		dispatch(incrementAPICount());

		return dispatch(sendBookingRequest(bookingRequest))
			.then(({ json, paymentInfo }: any) =>
				dispatch(
					handlePostBooking({ bookingRequest, json, paymentInfo }),
				),
			)
			.then(successCallback)
			.catch(() => {
				if (failureCallback) failureCallback();
				sendCoralogixLog({
					title: BOOKING_API_FLOW_EVENTS.FAILURE,
					severity: LOG_LEVELS.ERROR as any,
					id: String(id),
					methodName: 'makeBooking',
					category: LOG_CATEGORIES.API_ERROR,
				});
			});
	};

export const validateBookingLivePriceBreakup =
	({ booking, product }: any) =>
	(dispatch: any, getState: any) => {
		const timestamp = new Date().getTime();
		const { id } = product;
		const {
			promoObject: { promoCode },
			selectedVariantId,
		} = booking;
		const state = getState();
		const breakup = getBreakupObject(state);
		const { priceBreakup } = breakup;

		const { addOnEnabled, crossSellEnabled } = getProductFeatureFlags(
			state,
			id,
		);

		const variantBookingRequest = getVariantBookingRequest({
			bookings: state.bookings,
			comment: null,
			pricingMap: state.pricingStore.byProductId,
			product,
			breakup,
			shouldAllowAllBookings: addOnEnabled || crossSellEnabled,
		});

		// Disables Confirm & Pay CTA
		dispatch(makingBooking({ id }));
		const baseRequest = getPostRequest({
			variantBookingRequestList: variantBookingRequest,
			priceBreakup,
			couponCode: promoCode || '',
		});
		const request = getBaseRequestOptions(state, baseRequest);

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
			.catch((err: any) => {
				sendCoralogixLog({
					title: ERROR_MESSAGES.LIVE_PRICE_CHECK_FAILED,
					severity: LOG_LEVELS.ERROR as any,
					id,
					metaData: err,
					methodName: 'validateBookingLivePriceBreakup',
					category: LOG_CATEGORIES.API_ERROR,
				});
				return {};
			});
	};
