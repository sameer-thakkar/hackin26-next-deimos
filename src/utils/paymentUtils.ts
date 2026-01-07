import type { Dispatch } from 'react';
import AdyenCheckout from '@adyen/adyen-web';
import cardValidator from 'card-validator';
import Cookies from 'js-cookie';
import { setCookie } from 'nookies';
import type { ParsedUrlQuery } from 'querystring';

import embedScript from 'Components/common/embedScript';
import { notify } from 'Components/common/notify';

import type { TSavedCardState } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import {
	isOnDemandEnv,
	isProductionEnvironment,
	isServer,
} from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import { shouldEnableApplePay } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { handleBookingError } from 'Thunks/booking';
import { setBookingId, setBookingResponseData } from 'Actions/booking';

import {
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
} from 'Constants/analytics';
import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';
import {
	ADYEN,
	APPLE_PAY,
	BNPL_SAVED_CARD_ID,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	COOKIE,
	customEvents,
	ENABLE_PAYMENT_VERIFICATION_FLOW_FULL_SCALE,
	ERROR_LOG_TAGS,
	GOOGLE_PAY,
	HEADOUT_DOMAIN,
	LOG_CATEGORIES,
	NEW_PAYMENT_VERIFICATION_FLOW_ENABLED_TGIDS,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PAYPAL_SDK,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { sendException } from './coralogix/log';
import { getItineraryDetailsFromBooking } from './bookingUtils';
import { dispatchEvent } from './eventUtils';
import { getPatchRequest, getPostRequest } from './fetchUtils';
import fetch from './fetchWrapper';
import { error } from './logUtils';
import type { mappedStateTypes, TSupportedPaymentMethods } from './mappedProps';
import { scrollToFirstInputError } from './scrollUtils';
import {
	getApiBaseUrl,
	getQueryFromURLByName,
	getRedirectResultFromUrl,
	getSecureIdFromUrl,
} from './urlUtils';

export const fetchPaymentToken = (bookingRequest: any) => {
	const { paymentGatewayType, paymentCard } = bookingRequest;
	switch (paymentGatewayType) {
		case PAYMENT_GATEWAY_TYPE.CHECKOUT: {
			// Check for Checkout Flow first
			if ((window as any).CheckoutFlow) {
				return (window as any).CheckoutFlow.tokenizeCard();
			}

			// Fallback to Frames
			//@ts-ignore
			if (Frames) {
				//@ts-ignore
				Frames.cardholder.name = paymentCard.cardHolderName;
				//@ts-ignore
				return Frames.submitCard();
			}

			return Promise.reject();
		}
		default:
			return Promise.resolve();
	}
};

export const identifyCardProvider = (number: any) => {
	if (!number) return '';

	// visa
	let re = new RegExp('^4');
	if (number.match(re) != null) return 'visa';

	// Mastercard
	// Updated for Mastercard 2017 BINs expansion
	if (
		/^(5[1-5][0-9]{14}|2(22[1-9][0-9]{12}|2[3-9][0-9]{13}|[3-6][0-9]{14}|7[0-1][0-9]{13}|720[0-9]{12}))$/.test(
			number,
		)
	)
		return 'mastercard';

	// AMEX
	re = new RegExp('^3[47]');
	if (number.match(re) != null) return 'amex';

	// Discover
	re = new RegExp(
		'^(6011|622(12[6-9]|1[3-9][0-9]|[2-8][0-9]{2}|9[0-1][0-9]|92[0-5]|64[4-9])|65)',
	);
	if (number.match(re) != null) return 'discover';

	// Diners
	re = new RegExp('^36');
	if (number.match(re) != null) return 'diners';

	// Diners - Carte Blanche
	re = new RegExp('^30[0-5]');
	if (number.match(re) != null) return 'diners';

	// JCB
	re = new RegExp('^35(2[89]|[3-8][0-9])');
	if (number.match(re) != null) return 'jcb';

	// Visa Electron
	re = new RegExp('^(4026|417500|4508|4844|491(3|7))');
	if (number.match(re) != null) return 'visa';

	return '';
};

// Luhn's algo to check credit card validity
export const isValidCardNo = (cardNo: any) => {
	return cardValidator.number(cardNo).isValid;
};

/**
 * @see https://github.com/braintree/card-validator#credit-card-validator--
 */
export const isCardNumberPotentiallyValid = (cardNo: any) => {
	return cardValidator.number(cardNo).isPotentiallyValid;
};

export const confirmPayment = async ({ secureId, sessionId, status }: any) => {
	const requestData = getPatchRequest({ sessionId });
	const url = `${getApiBaseUrl()}/api/v2/itineraries/${secureId}/payment/confirm?status=${status}`;

	try {
		const response = await fetch(url, requestData);
		const data = await response.json();
		return data;
	} catch (confirmPaymentError) {
		// eslint-disable-next-line no-console
		console.trace({ confirmPaymentError });
	}
};

export const getPaymentMethodInfo = ({
	supportedPaymentMethods,
	paymentMethod,
}: {
	supportedPaymentMethods?: TSupportedPaymentMethods;
	paymentMethod: TPaymentMethod | null;
}) =>
	supportedPaymentMethods?.find(
		paymentMethodInfo => paymentMethodInfo.paymentMethod === paymentMethod,
	);

export const getPaymentGatewayCredentials = ({
	paymentGatewayCredentials,
	paymentGateway,
}: any) => paymentGatewayCredentials?.[paymentGateway] || {};

export const isPaymentGatewaySupported = ({
	supportedPaymentMethods,
	paymentGatewayType,
}: any) =>
	supportedPaymentMethods?.some(
		(paymentMethodInfo: any) =>
			paymentMethodInfo.paymentGatewayType === paymentGatewayType,
	);

export const getPaymentMethodDisplayName = (
	supportedPaymentMethods: any,
	paymentMethod: any,
) =>
	strings.PAYMENT_METHOD[
		paymentMethod as keyof typeof strings.PAYMENT_METHOD
	] ||
	getPaymentMethodInfo({ supportedPaymentMethods, paymentMethod })
		?.displayName ||
	capitalizeFirstLetter(String(paymentMethod).split('_').join(' '));

export const getCustomPaymentFieldLabel = (
	options: any,
	selectedOption: any, // @ts-expect-error TS(7031): Binding element 'value' implicitly has an 'any' ty... Remove this comment to see the full error message
) => options?.find(({ value }) => selectedOption === value)?.label || '';

export const isApplePaySupported = () =>
	!isServer() &&
	(window as any)?.ApplePaySession?.supportsVersion(APPLE_PAY.VERSION) &&
	(window as any)?.ApplePaySession?.canMakePayments();

export const getApplePaySupportType = async (state: mappedStateTypes) => {
	if (!shouldEnableApplePay(state) || !isApplePaySupported()) {
		sendVariableToDataLayer({
			name: 'Is Eligible For Apple Pay',
			value: false,
		});

		return null;
	}

	let supportType = APPLE_PAY.SUPPORT_TYPE.PASSIVE;
	const merchantIdentifier = APPLE_PAY.MERCHANT_ID;
	sendVariableToDataLayer({
		name: 'Is Eligible For Apple Pay',
		value: true,
	});

	return await (window as any).ApplePaySession.canMakePaymentsWithActiveCard(
		merchantIdentifier,
	)
		.then((canMakePayments: any) => {
			if (canMakePayments) {
				supportType = APPLE_PAY.SUPPORT_TYPE.ACTIVE;
			}
			sendVariableToDataLayer({
				name: 'Is Apple Pay Card Setup',
				value: !!canMakePayments,
			});
			return Promise.resolve(supportType);
		})
		.catch(() => Promise.reject(supportType));
};

export const validateApplePayMerchant = async ({
	session,
	tourCountry,
	merchantLabel,
	paymentGateway,
}: any) => {
	const request = getPostRequest();

	await fetch(
		`${getApiBaseUrl()}/api/v2/payment-gateway/applepay/validate-merchant?tourCountry=${tourCountry}&merchantLabel=${merchantLabel}&paymentGateway=${paymentGateway}`,
		request,
	)
		.then(response => response.json())
		.then(merchantSession => {
			session.completeMerchantValidation(merchantSession);
		})
		.catch(err => {
			error('Error fetching merchant session', err);
		});
};

export const getGooglePayClient = () => {
	const {
		ENVIRONMENT: { PRODUCTION, TEST },
	} = GOOGLE_PAY;

	const googleSdk = (window as any).google;
	if (googleSdk && googleSdk.payments) {
		const googlePayClient = new googleSdk.payments.api.PaymentsClient({
			environment: isProductionEnvironment() ? PRODUCTION : TEST,
		});
		return googlePayClient;
	}

	return null;
};

export const getGooglePaySupportType = async (
	cookies: Record<string, string>,
	merchantInfo?: {
		merchantId: string;
		merchantOrigin: string;
		authJwt: string;
	},
) => {
	try {
		const {
			API_VERSION,
			API_VERSION_MINOR,
			CARD_PAYMENT_METHOD: GPAY_CARD_PAYMENT_METHOD,
			SUPPORT_TYPE: { ACTIVE, PASSIVE, NOT_SUPPORTED },
			IOS_SUPPORT_TYPE_COOKIE,
		} = GOOGLE_PAY;

		if (cookies[IOS_SUPPORT_TYPE_COOKIE] && PlatformUtils.isIPhone()) {
			const supportType = cookies[IOS_SUPPORT_TYPE_COOKIE];
			sendVariableToDataLayer({
				name: 'Is Ready For Google Pay',
				value: supportType !== NOT_SUPPORTED,
			});
			sendVariableToDataLayer({
				name: 'Is Google Pay Setup',
				value: supportType === ACTIVE,
			});
			return supportType;
		}

		const googlePayClient = getGooglePayClient();

		if (!googlePayClient) return null;

		// Create the base request
		const isReadyToPayRequest = {
			apiVersion: API_VERSION,
			apiVersionMinor: API_VERSION_MINOR,
			allowedPaymentMethods: [GPAY_CARD_PAYMENT_METHOD],
			existingPaymentMethodRequired: true,
			...(merchantInfo && { merchantInfo }), // Add merchantInfo if provided
		};

		const isReadyToPayResponse = await googlePayClient?.isReadyToPay(
			isReadyToPayRequest,
		);
		const { result: hasGpaySupport, paymentMethodPresent } =
			isReadyToPayResponse || {};

		sendVariableToDataLayer({
			name: 'Is Ready For Google Pay',
			value: hasGpaySupport,
		});

		if (hasGpaySupport) {
			const supportType = paymentMethodPresent ? ACTIVE : PASSIVE;
			sendVariableToDataLayer({
				name: 'Is Google Pay Setup',
				value: supportType === ACTIVE,
			});

			if (PlatformUtils.isIPhone()) {
				setCookie(null, IOS_SUPPORT_TYPE_COOKIE, supportType);
			}
			return supportType;
		}
		if (PlatformUtils.isIPhone()) {
			setCookie(null, IOS_SUPPORT_TYPE_COOKIE, NOT_SUPPORTED);
		}
		return NOT_SUPPORTED;
	} catch (error) {
		sendException({
			exception: error,
			hint: {
				tags: {
					exceptionLabel: ERROR_LOG_TAGS.GOOGLE_PAY_API_FAILED,
				},
			},
			title: 'google pay api failed',
			methodName: 'getGooglePaySupportType',
			category: LOG_CATEGORIES.API_ERROR,
		});
		return false;
	}
};

export const getGooglePayTokenizationSpecifications = (publicKey: any) => {
	const {
		tokenizationSpecifications: { type, gateway },
	} = GOOGLE_PAY;

	return {
		type,
		parameters: {
			gateway,
			gatewayMerchantId: publicKey,
		},
	};
};

const trackRedirection = ({
	paymentGateway,
	paymentGatewayType,
}: {
	paymentGateway: string;
	paymentGatewayType: string;
}) =>
	trackEvent({
		eventName: '3DS Redirection Initiated',
		'Is 3DS Flow Native': false,
		'Directory Response': 'Challenge',
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]: paymentGateway,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]: paymentGatewayType,
	});

export const handleChargeAction = ({ bookingRequest, chargeAction }: any) => {
	const {
		lang,
		publicKey,
		paymentGatewayType,
		paymentMethod,
		paymentGateway,
	} = bookingRequest;
	const { actionData, actionHttpMethod, actionUrl } = chargeAction;
	if (
		paymentGatewayType === PAYMENT_GATEWAY_TYPE.ADYEN &&
		paymentMethod === PAYMENT_METHOD.CARD
	) {
		const { MD, PaReq } = actionData;
		const fetchWebpage = async () => {
			try {
				const configuration = {
					locale:
						ADYEN.SUPPORTED_LOCALES[lang as keyof Object] ||
						ADYEN.SUPPORTED_LOCALES['en'],
					environment: isProductionEnvironment() ? 'live' : 'test',
					clientKey: publicKey,
				};
				trackRedirection({ paymentGateway, paymentGatewayType });
				// @ts-expect-error TS(2345): Argument of type '{ locale: Function | (() => string)... Remove this comment to see the full error message
				const checkout = await AdyenCheckout(configuration);
				// @ts-ignore
				checkout
					?.create('card')
					?.mount('#adyen-payment-fields-wrapper')
					?.handleAction({
						paymentMethodType: 'scheme',
						url: actionUrl,
						// @ts-ignore
						data: {
							MD,
							PaReq,
							TermUrl: window.location.href,
						},
						method: actionHttpMethod,
						type: 'redirect',
					});
			} catch (error) {
				//
			}
		};

		const { type } = actionData;
		if (type === ADYEN.NATIVE_3DS) {
			dispatchEvent(customEvents.ADTEN_CHALLENGE_MODAL_OPEN);
		} else {
			fetchWebpage();
		}
	} else {
		if (paymentMethod === PAYMENT_METHOD.CARD) {
			trackRedirection({ paymentGateway, paymentGatewayType });
		}

		window.location.replace(actionUrl);
	}
};

export const enableCheckoutTokenization = (bookingRequest: any) => {
	const { paymentMethod, paymentGatewayType } = bookingRequest;
	if (
		paymentMethod === PAYMENT_METHOD.CARD &&
		paymentGatewayType === PAYMENT_GATEWAY_TYPE.CHECKOUT
	) {
		// @ts-expect-error TS(2304): Cannot find name 'Frames'
		Frames?.enableSubmitForm();
	}
};

export const hasRedirectedFromPaymentFlow = (location: any) => {
	const secureId = getSecureIdFromUrl(location);
	const redirectResult = getRedirectResultFromUrl(location);
	const ckoSessionId = getQueryFromURLByName(
		location,
		QUERY_PARAM.CKO_SESSION_ID,
	);

	const hasAdyenRedirectParams = !!secureId && !!redirectResult;
	const hasCheckoutRedirectParams = !!secureId && !!ckoSessionId;

	return hasAdyenRedirectParams || hasCheckoutRedirectParams;
};

export type TPaypalConfig = {
	metadata: {
		scriptUrl: string;
		parameters: string;
		isPromotionalMessagingEnabled?: boolean;
	};
};

export const embedPaypalSDKScript = ({
	paypalConfig,
	callback = () => {},
}: {
	paypalConfig: TPaypalConfig;
	callback?: () => void;
}) => {
	const { scriptUrl, parameters } = paypalConfig?.metadata ?? {};
	if (scriptUrl && parameters) {
		const { dataPartnerAttributionId } = JSON.parse(parameters);
		const script = embedScript({
			id: PAYPAL_SDK,
			scriptSrc: scriptUrl,
			scriptAsync: true,
			isServer: typeof window === 'undefined',
			callback,
		}) as HTMLScriptElement;
		script.setAttribute(
			'data-partner-attribution-id',
			dataPartnerAttributionId,
		);

		return script;
	}
};

export const handleBookingErrorState = async ({
	bookingResponse,
	bookingRequest,
	hostName,
	dispatch,
	err,
	customAction,
	shouldInvokeFailItinerary = true,
	resetBookingResponse = true,
}: {
	bookingResponse: Record<string, any>;
	bookingRequest: any;
	hostName?: string;
	dispatch: Dispatch<any>;
	err: any;
	customAction?: () => void;
	shouldInvokeFailItinerary?: boolean;
	resetBookingResponse?: boolean;
}) => {
	try {
		const secureId = bookingResponse?.secureId;
		const requestData = getPostRequest();
		const failItineraryEndpoint = `${hostName}/api/v1/itineraries/${secureId}/fail-itinerary`;

		if (shouldInvokeFailItinerary) {
			await fetch(failItineraryEndpoint, requestData);
		}
	} catch (e) {
		sendException({
			title: 'Fail-Itinerary-API-exception',
			metaData: {
				error: e,
				id: bookingRequest.id,
			},
		});
	} finally {
		if (resetBookingResponse) {
			dispatch(
				setBookingId({
					id: bookingRequest.id,
					json: bookingResponse,
					resetBookingId: true,
				}),
			);
			dispatch(
				setBookingResponseData({
					id: bookingRequest.id,
					resetBookingResponse: true,
				}),
			);
		}
		dispatch(handleBookingError({ err, bookingRequest }));
		customAction?.();
	}
};

export const getAdyenEnv = () => {
	if (
		isProductionEnvironment() ||
		process.env.NEXT_PUBLIC_BASE_URL?.includes(HEADOUT_DOMAIN)
	) {
		return ADYEN.ENV.LIVE;
	}

	if (isOnDemandEnv()) {
		return ADYEN.ENV.ODE;
	}

	return ADYEN.ENV.TEST;
};

export const checkWhichPaymentMethod = (paymentMethod: TPaymentMethod) => {
	return {
		isCard: paymentMethod === PAYMENT_METHOD.CARD,
		isPaypal: paymentMethod === PAYMENT_METHOD.PAYPAL,
		isPaypalPayLater: paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
		isApplePay: paymentMethod === PAYMENT_METHOD.APPLE_PAY,
		isGooglePay: paymentMethod === PAYMENT_METHOD.GOOGLE_PAY,
		isFpx: paymentMethod === PAYMENT_METHOD.FPX_ONLINE_BANKING,
		isIdeal: paymentMethod === PAYMENT_METHOD.IDEAL,
		isAffirm: paymentMethod === PAYMENT_METHOD.AFFIRM,
	};
};

/**
 * Gets Google Pay merchant information if available
 *
 * @param supportedPaymentMethods The list of supported payment methods
 * @param paymentGatewayCredentials The payment gateway credentials
 * @param host The current host
 * @returns The merchant info object if all required data is available, null otherwise
 */
export const getGooglePayMerchantInfo = ({
	supportedPaymentMethods,
	paymentGatewayCredentials,
	host,
}: {
	supportedPaymentMethods: TSupportedPaymentMethods;
	paymentGatewayCredentials: any;
	host?: string;
}) => {
	// Get Google Pay payment method info
	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: PAYMENT_METHOD.GOOGLE_PAY,
	});

	if (!paymentMethodInfo) return null;

	// Get Google Pay credentials
	const { googlePayMerchantID, googlePaySignedJwt } =
		getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway: paymentMethodInfo.paymentGateway,
		});

	// Return merchant info if all required data is available
	if (googlePayMerchantID && googlePaySignedJwt && host) {
		return {
			merchantId: googlePayMerchantID,
			merchantOrigin: host,
			authJwt: googlePaySignedJwt,
		};
	}

	return null;
};

export const shouldAllowPaymentRetry = (flowType?: string): boolean => {
	if (!flowType) return true;

	return (
		flowType !== BOOKING_FLOW_TYPE.SEATMAP &&
		flowType !== BOOKING_FLOW_TYPE.RESERVATION &&
		flowType !== BOOKING_FLOW_TYPE.EXTERNAL_SEATMAP &&
		flowType !== BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER
	);
};

export const getPaymentFailureRedirectConfig = (
	flowType?: string,
): {
	stage: string;
	subStage?: string;
} => {
	return shouldAllowPaymentRetry(flowType)
		? {
				stage: BOOKING_FLOW_STAGE.PAYMENT,
				subStage: BOOKING_FLOW_SUBSTAGE.RETRY_PAYMENT,
		  }
		: {
				stage: BOOKING_FLOW_STAGE.CHECKOUT,
		  };
};

/**
 * Checks if the new payment verification flow is enabled for a given TGID
 * @param params - Object containing tgid and optional paymentMethod
 * @param params.tgid - Tour Group ID
 * @param params.paymentMethod - Optional payment method to check
 * @returns boolean indicating if verification flow should be used
 */
export const isPaymentVerificationFlowEnabled = ({
	tgid,
	paymentMethod,
}: {
	tgid: string | number;
	paymentMethod?: TPaymentMethod;
}): boolean => {
	// Disable payment verification flow for Apple Pay
	if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
		return false;
	}

	// If full scale is enabled, return true for all cases
	if (ENABLE_PAYMENT_VERIFICATION_FLOW_FULL_SCALE) return true;

	return NEW_PAYMENT_VERIFICATION_FLOW_ENABLED_TGIDS.includes(String(tgid));
};

export const onRetryCTAClicked = ({
	id,
	flowType,
	paymentMethod,
	query,
	supportedPaymentMethods,
	shouldInvokeLivePriceCheck,
	isReserveNowPayLaterSelected,
	setForceValidate,
	validateBookingRequest,
	initiateBookingRequest,
	performLivePriceCheck,
	isCheckoutFlowSDKEnabledForCard,
	savedCardDetails,
}: {
	id: string;
	flowType: string;
	isReserveNowPayLaterSelected: boolean;
	paymentMethod?: TPaymentMethod | null;
	query: ParsedUrlQuery;
	supportedPaymentMethods: any;
	shouldInvokeLivePriceCheck: boolean;
	setForceValidate: (arg: boolean) => void;
	validateBookingRequest: () => { isValid: boolean; error: any };
	initiateBookingRequest: () => Promise<unknown> | undefined;
	performLivePriceCheck: () => Promise<unknown> | undefined;
	isCheckoutFlowSDKEnabledForCard: boolean;
	savedCardDetails?: TSavedCardState;
}) => {
	if (paymentMethod === undefined) {
		return notify.show({
			text: strings.SELECT_PAYMENT_METHOD,
			type: 'error',
			timeout: 3000,
		});
	}

	const secureIdFromCookies = Cookies.get(COOKIE.RETRY_PAYMENT);
	if (secureIdFromCookies !== query?.secureId) {
		return window?.location?.reload();
	}

	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod,
	});

	setForceValidate(true);

	// if the payment method is card and the saved card id is not present and the checkout flow sdk is present, then tokenize the card to check for the card errors
	if (
		paymentMethodInfo?.paymentMethod === PAYMENT_METHOD.CARD &&
		!savedCardDetails?.savedCardId &&
		(window as any).CheckoutFlow
	) {
		(window as any).CheckoutFlow.tokenizeCard();
	}

	const { isValid, error: errorMessage } = validateBookingRequest();

	trackEvent({
		eventName: 'Confirm & Pay Clicked',
		'Payment Attempt': 'Retry',
		'Tour Group ID': id,
		'Flow Type': flowType,
		'Details Valid': isValid,
		'Payment Method': paymentMethod,
		[ANALYTICS_PROPERTIES.POSITION]: 'Retry',
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
			paymentMethodInfo?.paymentGatewayType,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]:
			paymentMethodInfo?.paymentGateway,
		[ANALYTICS_PROPERTIES.SELECTED_PAYMENT_TIME]:
			isReserveNowPayLaterSelected
				? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
				: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
		...(paymentMethodInfo?.paymentMethod === PAYMENT_METHOD.CARD &&
			paymentMethodInfo?.paymentGatewayType ===
				PAYMENT_GATEWAY_TYPE.CHECKOUT && {
				[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]:
					isCheckoutFlowSDKEnabledForCard ? 'Flows' : 'Frames',
			}),
	});

	if (!isValid) {
		notify.show({
			text: errorMessage,
			type: 'error',
			timeout: 3000,
		});
		return setTimeout(
			() => scrollToFirstInputError({ isMobile: true }),
			100,
		);
	}

	if (shouldInvokeLivePriceCheck) {
		return performLivePriceCheck();
	}

	return initiateBookingRequest();
};

export const getPaymentSectionHeading = ({
	hasOnlySinglePaymentMethod,
	isReserveNowPayLaterSelected,
	isRetryFlow,
	isPayNowPage,
}: {
	hasOnlySinglePaymentMethod?: boolean;
	isReserveNowPayLaterSelected?: boolean;
	isRetryFlow?: boolean;
	isPayNowPage?: boolean;
}): string => {
	switch (true) {
		case isPayNowPage:
			return strings.PAY_NOW.HEADING;
		case isReserveNowPayLaterSelected:
			return strings.RESERVE_NOW_PAY_LATER.PAYMENT_HEADING;
		case hasOnlySinglePaymentMethod:
			return strings.MWEB_CHECKOUT_PAGE.PAY_WITH_CARD_TYPE;
		case isRetryFlow:
			return strings.RETRY_PAYMENT.RETRY_PAYEMENT_WITH;
		default:
			return strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION;
	}
};

export const getBnplSavedCard = (
	state: any,
	paymentGatewayType: TPaymentGatewayType,
) => {
	const itineraryDetails = getItineraryDetailsFromBooking(state);
	const cardDetails: {
		cardType: string;
		brand: string;
		lastFourDigits: string;
		expiryMonth: number;
		expiryYear: number;
		country: string;
	} = itineraryDetails?.cardDetails;
	if (!cardDetails || !cardDetails?.lastFourDigits) return null;
	return {
		cardType: cardDetails?.cardType,
		cardScheme: cardDetails?.brand,
		lastFourDigits: cardDetails?.lastFourDigits,
		expiryMonth: cardDetails?.expiryMonth,
		expiryYear: cardDetails?.expiryYear,
		country: cardDetails?.country,
		id: BNPL_SAVED_CARD_ID,
		displayName: 'BNPL Saved Card',
		isCvvRequired: false,
		paymentGatewayType,
	};
};

/**
 * Tracks payment polling completion with load time measurement.
 * Returns a callback that fires 'Polling Completed' event when invoked.
 */
export const trackPollingCompleted = (paymentType: TPaymentMethod) => {
	const startTime = performance.now();
	return () => {
		const endTime = performance.now();
		const loadTime = endTime - startTime;

		trackEvent({
			eventName: 'Polling Completed',
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: paymentType,
			[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime,
		});
	};
};
