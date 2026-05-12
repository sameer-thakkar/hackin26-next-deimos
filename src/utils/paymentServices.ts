import Cookies from 'js-cookie';
import type { TSavedCardsResponse } from 'src/types/pricing';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import fetch from 'Utils/fetchWrapper';
import { log } from 'Utils/logUtils';
import {
	confirmPayment,
	isPaymentVerificationFlowEnabled,
	trackPollingCompleted,
} from 'Utils/paymentUtils';
import { intlAdapter } from 'I18n/intlAdapter';

import { triggerItineraryRequest } from 'Thunks/itinerary';

import type { TPaymentMethod } from 'Constants/constants';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	COOKIE,
	CUSTOM_HEADER,
	FAIL_ITINERARY_API,
	FPX_FAILURE_CASES,
	IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAYMENT_METHOD,
	PAYMENT_POLLING_STATE,
	POST_PAYMENT_REDIRECTION_TYPE,
	QUERY_PARAM,
	THREE_DS_REDIRECT_TYPE,
	VERIFICATION_PAYMENT_API_FAILURE,
} from 'Constants/constants';

import { bookingFlowReplace, getBookingFlowUrl } from './bookingFlowUtils';
import { getApiLanguageParameter, getPostRequest } from './fetchUtils';
import { loadMessages } from 'I18n/loadMessages';
import {
	getApiBaseUrl,
	getQueryFromURLByName,
	getRedirectResultFromUrl,
	getSecureIdFromUrl,
	isPayNowPageUrl,
	removeMultiplePageQueries,
} from './urlUtils';

const delay = (delay: number) =>
	new Promise(resolve => setTimeout(resolve, delay));

const getPaymentStatus = async (secureId: string) => {
	const response = await fetch(
		`${getApiBaseUrl()}/api/v1/itineraries/payment-status?secureId=${secureId}`,
	);
	return response.json();
};

export const pollPaymentStatusService = async ({
	failPaymentStatusCb,
	successPaymentStatusCb,
	secureId,
	maxPollingAttempts = 10, // Max number of polling attempts
	pollingInterval = 3000, // Polling interval in milliseconds
	paymentType,
}: {
	failPaymentStatusCb: () => Promise<void> | void;
	successPaymentStatusCb: () => Promise<void> | void;
	secureId: string;
	maxPollingAttempts?: number;
	pollingInterval?: number;
	paymentType: TPaymentMethod;
}) => {
	let pollingCount = 0;
	const trackCompleted = trackPollingCompleted(paymentType);

	// Define the polling function
	const poll = async (): Promise<void> => {
		pollingCount++;

		try {
			const paymentStatusResponse = await getPaymentStatus(secureId);
			const { pollingState, data } = await paymentStatusResponse;
			if (pollingState === PAYMENT_POLLING_STATE.STOP) {
				trackCompleted();
				if (data?.paymentSuccessful) {
					return successPaymentStatusCb();
				} else {
					return failPaymentStatusCb();
				}
			}

			if (
				pollingState === PAYMENT_POLLING_STATE.CONTINUE &&
				pollingCount < maxPollingAttempts
			) {
				await delay(pollingInterval);
				return poll();
			} else {
				trackCompleted();
				return failPaymentStatusCb();
			}
		} catch (error) {
			trackCompleted();
			return failPaymentStatusCb();
		}
	};

	await poll();
};

// API function to fetch saved cards from the backend.
export async function fetchSavedCardsApi({
	lang = 'en',
}: {
	lang?: string;
}): Promise<TSavedCardsResponse | null> {
	const baseUrl = `${getApiBaseUrl()}/api/v1/payment/saved-cards`;
	const langParam = getApiLanguageParameter(lang);

	const customHeaders = new Headers();
	customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);

	const url = `${baseUrl}?${langParam}`;

	const response = await fetch(url, { headers: customHeaders });
	if (response.status === 404) {
		return null;
	}
	if (!response.ok) {
		throw new Error(`Saved cards API error - ${response.status}`);
	}
	const json = (await response.json()) as TSavedCardsResponse;
	return json || null;
}

export const handlePostRedirectionParams = async ({
	id,
	lang,
	onPaymentError,
	shouldInvokePaymentRetry,
	secureIdFromParam,
	postPaymentRedirect = POST_PAYMENT_REDIRECTION_TYPE.CONFIRMATION,
	manageBookingUrl,
}: {
	id?: string;
	lang?: string;
	onPaymentError: (error: any) => void;
	shouldInvokePaymentRetry: boolean;
	secureIdFromParam?: string;
	postPaymentRedirect?: POST_PAYMENT_REDIRECTION_TYPE;
	manageBookingUrl?: string | null;
}): Promise<void> => {
	const messages = await loadMessages({ lang: lang ?? 'en' });
	const intl = intlAdapter({ messages: messages as any });
	const location = window.location;
	if (!id) return;
	const secureId =
		secureIdFromParam ?? (getSecureIdFromUrl(location) as string);
	const redirectResult = getRedirectResultFromUrl(location) as string;
	const redirectType = getQueryFromURLByName(location, QUERY_PARAM.REDIRECT);
	const resultCode = getQueryFromURLByName(location, QUERY_PARAM.RESULT_CODE);
	const ckoSessionId = getQueryFromURLByName(
		location,
		QUERY_PARAM.CKO_SESSION_ID,
	);
	const localizedErrorMessage = getQueryFromURLByName(
		location,
		QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
	);

	let skipRedirectToPaymentFailure = false;

	const verificationHandler = async (
		successCallback?: () => void,
	): Promise<boolean> => {
		const url = `${getApiBaseUrl()}/api/v1/itineraries/${secureId}/verify-payment?redirectResult=${encodeURIComponent(
			redirectResult,
		)}`;
		try {
			const response = await fetch(url);

			if (response.ok) {
				const result = await response.json();
				const wasAuthSuccessful = !!result;

				if (wasAuthSuccessful) {
					// Call success callback before redirect (if provided)
					if (successCallback) {
						successCallback();
					}
					if (
						postPaymentRedirect ===
						POST_PAYMENT_REDIRECTION_TYPE.CONFIRMATION
					) {
						const confirmationUrl = getBookingFlowUrl({
							id,
							lang,
							stage: BOOKING_FLOW_STAGE.CONFIRMATION,
							key: secureId,
							trackConversion: true,
						});
						window.location.replace(confirmationUrl);
					} else if (
						postPaymentRedirect ===
							POST_PAYMENT_REDIRECTION_TYPE.MANAGE_BOOKING &&
						manageBookingUrl
					)
						window.location.replace(manageBookingUrl as string);
					return true;
				}
			}
		} catch (error: unknown) {
			log('Error occurred while verifying payment.', error);

			const errorDetails = {
				url: url,
				...(error instanceof TypeError
					? {
							type: 'Network error',
							message: error?.message,
					  }
					: error ?? {}),
			};

			sendCoralogixLog({
				title: VERIFICATION_PAYMENT_API_FAILURE,
				severity: LOG_LEVELS.ERROR as any,
				id: String(id),
				methodName: 'verificationHandler',
				category: LOG_CATEGORIES.API_ERROR,
				metaData: errorDetails,
			});
		}

		return false;
	};

	const pollPaymentVerification = async () => {
		const maxPollingAttempts = 15; // Number of polling attempts
		const pollingInterval = 3000; // Poll every 3 seconds
		let pollingCount = 0;
		let stageChanged = false;
		const trackCompleted = trackPollingCompleted(
			PAYMENT_METHOD.FPX_ONLINE_BANKING,
		);

		const poll = async () => {
			stageChanged = await verificationHandler(trackCompleted);
			pollingCount++;

			if (!stageChanged) {
				if (pollingCount < maxPollingAttempts) {
					setTimeout(poll, pollingInterval);
				} else {
					trackCompleted();
					await forceFailPayment({
						secureId,
						redirectResult,
						id,
						shouldInvokePaymentRetry,
						lang: lang as string,
						onPaymentError: onPaymentError,
					});
				}
			}
		};

		await poll();
	};

	const pollPaymentVerificationAffirm = async () => {
		const verificationSuccessful = await verificationHandler();

		if (!verificationSuccessful) {
			await pollPaymentStatusService({
				secureId: secureId as string,
				failPaymentStatusCb: async () => {
					await forceFailPayment({
						secureId,
						redirectResult,
						id,
						shouldInvokePaymentRetry,
						lang: lang as string,
						onPaymentError: onPaymentError,
					});
				},
				successPaymentStatusCb: async () => {
					if (
						postPaymentRedirect ===
						POST_PAYMENT_REDIRECTION_TYPE.CONFIRMATION
					) {
						const confirmationUrl = getBookingFlowUrl({
							id,
							lang,
							stage: BOOKING_FLOW_STAGE.CONFIRMATION,
							key: secureId,
							trackConversion: true,
						});
						window.location.replace(confirmationUrl);
					} else if (
						postPaymentRedirect ===
							POST_PAYMENT_REDIRECTION_TYPE.MANAGE_BOOKING &&
						manageBookingUrl
					)
						window.location.replace(manageBookingUrl as string);
				},
				paymentType: PAYMENT_METHOD.AFFIRM,
			});
		}
	};

	if (secureId && redirectResult) {
		if (redirectType === PAYMENT_METHOD.FPX_ONLINE_BANKING) {
			// @ts-expect-error TS(2345)
			if (!FPX_FAILURE_CASES.includes(resultCode)) {
				await pollPaymentVerification();
			} else {
				await forceFailPayment({
					secureId,
					redirectResult,
					id,
					shouldInvokePaymentRetry,
					lang: lang as string,
					onPaymentError: onPaymentError,
				});
			}
		} else if (redirectType === PAYMENT_METHOD.AFFIRM) {
			await pollPaymentVerificationAffirm();
		} else {
			skipRedirectToPaymentFailure = await verificationHandler();
		}
	}

	if (
		redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
		redirectType === PAYMENT_METHOD.IDEAL ||
		redirectType === PAYMENT_METHOD.GOOGLE_PAY
	) {
		if (secureId && ckoSessionId) {
			const status = 'fail' as const;
			await confirmPayment({
				secureId,
				sessionId: ckoSessionId,
				status,
			});
		}

		const showLocalizedMessage =
			(redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
				redirectType === PAYMENT_METHOD.GOOGLE_PAY) &&
			localizedErrorMessage
				? localizedErrorMessage
				: undefined;

		sendCoralogixLog({
			title: IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE,
			severity: LOG_LEVELS.INFO as any,
			id: String(id),
			metaData: {
				message: intl.t('THREE_DS_FAILURE'),
				code: 8000,
				redirectType,
			},
			methodName: 'handlePostRedirectionParams',
		});

		if (!skipRedirectToPaymentFailure) {
			await redirectToPaymentRetry({
				secureId,
				lang: lang as string,
				shouldInvokePaymentRetry,
			});
		}

		onPaymentError({
			id,
			error: {
				message: showLocalizedMessage ?? intl.t('THREE_DS_FAILURE'),
				code: 8000,
			},
		});
	} else if (
		secureId &&
		!isPayNowPageUrl() &&
		isPaymentVerificationFlowEnabled({
			tgid: id,
			paymentMethod: redirectType as TPaymentMethod,
		})
	) {
		const itineraryDetails = await triggerItineraryRequest(secureId);
		const errorMessage =
			itineraryDetails?.failedReason?.localisedMessage ??
			intl.t('THREE_DS_FAILURE');

		onPaymentError({
			id,
			error: {
				message: errorMessage,
				code: 8000,
			},
		});
	}

	// Cleanup redirect query params
	if (
		redirectType !== PAYMENT_METHOD.FPX_ONLINE_BANKING &&
		redirectType !== PAYMENT_METHOD.AFFIRM &&
		(redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
			redirectType === PAYMENT_METHOD.GOOGLE_PAY ||
			ckoSessionId ||
			redirectResult)
	) {
		removeRedirectQueryParams();
	}
};

/**
 * This is a potential fix proposed by Google Pay team to solve the ranking issue (PAY-48).
 * To verify if the solution is working on prod or not, we are enabling these only for few MBs.
 * @see https://headout.atlassian.net/browse/PAY-48
 */
export const isGooglePayTestHost = (currentHost: string): boolean => {
	const allowedHosts = [
		'book.lakegenevatickets.com',
		'book.tours-belfast.com',
		'book.malta-tours.com',
		'book.boston-ticket.com',
	];
	return allowedHosts.includes(currentHost);
};

export const removeRedirectQueryParams = () => {
	removeMultiplePageQueries([
		QUERY_PARAM.REDIRECT,
		QUERY_PARAM.SECURE_ID,
		QUERY_PARAM.CKO_SESSION_ID,
		QUERY_PARAM.REDIRECT_RESULT,
		QUERY_PARAM.RESULT_CODE,
		QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
	]);
};

const redirectToPaymentRetry = async ({
	lang,
	shouldInvokePaymentRetry,
	secureId,
}: {
	lang: string;
	shouldInvokePaymentRetry: boolean;
	secureId: string;
}) => {
	if (shouldInvokePaymentRetry) {
		removeRedirectQueryParams();
		Cookies.set(COOKIE.RETRY_PAYMENT, secureId);
		Cookies.set(COOKIE.RETRY_PAYMENT_FAILURE_URL, window?.location.href);
		return bookingFlowReplace({
			lang,
			stage: BOOKING_FLOW_STAGE.PAYMENT,
			subStage: BOOKING_FLOW_SUBSTAGE.RETRY_PAYMENT,
			key: secureId,
		});
	}
};

const forceFailPayment = async ({
	id,
	secureId,
	redirectResult,
	onPaymentError,
	lang,
	shouldInvokePaymentRetry,
}: {
	id: string;
	secureId: string;
	redirectResult: string;
	onPaymentError: (args: any) => void;
	lang: string;
	shouldInvokePaymentRetry: boolean;
}) => {
	const messages = await loadMessages({ lang });
	const intl = intlAdapter({ messages: messages as any });
	const url = `${getApiBaseUrl()}/api/v1/itineraries/${secureId}/fail-itinerary?redirectResult=${encodeURIComponent(
		redirectResult,
	)}`;
	try {
		const requestData = getPostRequest();
		await fetch(url, requestData).finally(() => {
			redirectToPaymentRetry({
				secureId,
				lang,
				shouldInvokePaymentRetry,
			});
			onPaymentError({
				id,
				error: {
					message: intl.t('FAILED_PAYMENT_RETRY'),
					code: 8000,
				},
			});
			sendCoralogixLog({
				title: FAIL_ITINERARY_API.USER_MESSAGE,
				severity: LOG_LEVELS.INFO as any,
				id: String(id),
				metaData: {
					message: intl.t('FAILED_PAYMENT_RETRY'),
				},
				methodName: 'forceFailPayment',
			});
		});
	} catch (error: unknown) {
		log('Error occurred while forcing payment failure.', error);

		const errorDetails = {
			url: url,
			...(error instanceof TypeError
				? {
						type: 'Network error',
						message: (error as TypeError)?.message,
				  }
				: (error as any) ?? {}),
		};

		sendCoralogixLog({
			title: FAIL_ITINERARY_API.API_FAILURE,
			severity: LOG_LEVELS.ERROR as any,
			id: String(id),
			methodName: 'forceFailPayment',
			category: LOG_CATEGORIES.API_ERROR,
			metaData: errorDetails,
		});
	}
	removeRedirectQueryParams();
};
