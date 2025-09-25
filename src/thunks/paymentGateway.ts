import { fetchSavedCardsApi } from 'src/utils/paymentServices';

import { notify } from 'Components/common/notify';

import { sendException } from 'Utils/coralogix/log';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import type { mappedStateTypes } from 'Utils/mappedProps';
import {
	embedPaypalSDKScript,
	getApplePaySupportType,
	getGooglePaySupportType,
} from 'Utils/paymentUtils';
import { getClientCurrency } from 'Utils/pricingUtils';
import { getPricing, getUser } from 'Utils/stateUtils';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';

import { fetchPaymentSessionForFlowMethods } from 'Thunks/paymentSession';
import {
	setPaymentGatewayDetails,
	setSavedCards,
} from 'Actions/paymentGateway';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import type { PAYMENT_PLAN } from 'Constants/constants';
import {
	CUSTOM_HEADER,
	GOOGLE_PAY,
	LOG_CATEGORIES,
	PAYMENT_METHOD,
	PAYPAL_SDK,
} from 'Constants/constants';

export const fetchPaymentGateway =
	({
		ids,
		lang = 'en',
		tourCity,
		userCountryCode,
		cookies,
		merchantInfo,
		paymentPlan,
		signal,
		cleanupHandler,
	}: {
		ids: (string | number)[];
		lang?: string;
		tourCity: string;
		userCountryCode: string;
		paymentPlan?: keyof typeof PAYMENT_PLAN;
		cookies: Record<string, string>;
		merchantInfo?: {
			merchantId: string;
			merchantOrigin: string;
			authJwt: string;
		};
		signal?: AbortSignal;
		cleanupHandler?: () => void;
	}) =>
	async (dispatch: (...args: any[]) => void, getState: any) => {
		const state: mappedStateTypes = getState();
		const pricing = getPricing(state, ids[0]);
		const baseUrl = `${getApiBaseUrl()}/api/v3/payment-gateway/`;

		// Ensure ids is always an array of strings or numbers
		const normalizedIds = (Array.isArray(ids) ? ids : [ids]).filter(
			id => typeof id === 'string' || typeof id === 'number',
		);

		const langParam = getApiLanguageParameter(lang);
		const applePaySupport = await getApplePaySupportType(state);
		const googlePaySupport = await getGooglePaySupportType(
			cookies,
			merchantInfo,
		);
		const query = {
			tourGroupId: normalizedIds,
			tourCity,
			...(pricing && { clientCurrency: getClientCurrency(pricing) }),
			...(userCountryCode && { userCountry: userCountryCode }),
			...(applePaySupport && { applePaySupport }),
			...(googlePaySupport && { googlePaySupport }),
			...(paymentPlan && { paymentPlan }),
		};
		const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
			sort: false,
			arrayFormat: 'comma',
		})}${langParam}`;

		const customHeaders = new Headers();
		if (typeof window !== 'undefined') {
			customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);
		}

		if (normalizedIds.length === 0) {
			sendException({
				exception: 'payment gateway api - tgid not found',
				hint: {
					extra: { query, url, customHeaders },
				},
				title: 'payment gateway api - tgid not found',
				categoty: LOG_CATEGORIES.API_ERROR,
				methodName: 'fetchPaymentGateway',
			});
			return;
		}

		return fetch(url, { headers: customHeaders, signal })
			.then(response => response.json())
			.then(json => {
				const supportedPaymentMethods = [
					...(json?.supportedPaymentMethods || []),
				];

				const user = getUser(state);
				const paypalConfig = supportedPaymentMethods.filter(
					({ paymentMethod }) =>
						paymentMethod === PAYMENT_METHOD.PAYPAL ||
						paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
				)?.[0];

				const shouldEmbedPaypalScript =
					typeof window !== 'undefined' &&
					!document.getElementById(PAYPAL_SDK) &&
					!!paypalConfig?.metadata;

				if (shouldEmbedPaypalScript) {
					embedPaypalSDKScript({
						paypalConfig,
					});
				}

				const googlePayPaymentMethodListingException =
					googlePaySupport === GOOGLE_PAY.SUPPORT_TYPE.ACTIVE &&
					supportedPaymentMethods?.length &&
					supportedPaymentMethods.shift().paymentMethod !==
						PAYMENT_METHOD.GOOGLE_PAY;

				if (googlePayPaymentMethodListingException) {
					sendException({
						exception:
							'supportedPaymentMethods exception - GOOGLE_PAY.SUPPORT_TYPE.ACTIVE',
						hint: {
							extra: { request: query, response: json, user },
						},
						methodName: 'fetchPaymentGateway',
					});
				}

				dispatch(setPaymentGatewayDetails(json));

				// Automatically fetch payment session for Flow SDK enabled methods
				fetchPaymentSessionForFlowMethods({
					dispatch,
					supportedPaymentMethods: [
						...(json?.supportedPaymentMethods || []),
					],
					lang,
					signal,
				});
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(
					'An error occurred while fetching payment gateway details',
					err,
				);
				notify.showNetworkError(err);
			})
			.finally(() => {
				cleanupHandler?.();
			});
	};

export type TFetchavedCardsProps = {
	lang?: string;
	skipApiCall?: boolean;
};
export const fetchSavedCards =
	({ lang = 'en', skipApiCall = false }: TFetchavedCardsProps) =>
	async (dispatch: (...args: any[]) => void) => {
		if (skipApiCall) {
			return;
		}

		try {
			const savedCardsResponse = await fetchSavedCardsApi({ lang });
			if (savedCardsResponse === null) {
				dispatch(setSavedCards(null)); // User not logged in - set empty saved cards
				return;
			}
			dispatch(setSavedCards(savedCardsResponse));
		} catch (err: any) {
			dispatch(setSavedCards(null)); // Set empty saved cards on error

			sendException({
				exception: 'Failed to fetch saved cards',
				hint: {
					extra: { error: err },
				},
				title: 'An error occurred while fetching saved cards',
				category: LOG_CATEGORIES.API_ERROR,
				methodName: 'fetchSavedCards',
			});
		}
	};
