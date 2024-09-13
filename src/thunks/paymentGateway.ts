import { notify } from 'Components/common/notify';

import { trackEvent } from 'Utils/analytics';
import { sendException } from 'Utils/coralogix/log';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import {
	embedPaypalSDKScript,
	getApplePaySupportType,
	getGooglePaySupportType,
} from 'Utils/paymentUtils';
import { getUser } from 'Utils/stateUtils';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';

import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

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
	}: {
		ids: (string | number)[];
		lang?: string;
		tourCity: string;
		userCountryCode: string;
		cookies: any;
	}) =>
	async (dispatch: any, getState: any) => {
		const state = getState();
		const baseUrl = `${getApiBaseUrl()}/api/v3/payment-gateway/`;
		const langParam = getApiLanguageParameter(lang);
		const applePaySupport = await getApplePaySupportType(state);
		const googlePaySupport = await getGooglePaySupportType(cookies);
		const query = {
			tourGroupId: ids,
			tourCity,
			...(userCountryCode && { userCountry: userCountryCode }),
			...(applePaySupport && { applePaySupport }),
			...(googlePaySupport && { googlePaySupport }),
		};
		const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
			sort: false,
			arrayFormat: 'comma',
		})}${langParam}`;

		const customHeaders = new Headers();
		customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);

		if (ids.length === 0) {
			sendException({
				exception: 'payment gateway api - tgid not found',
				hint: {
					extra: { query, url, customHeaders },
				},
				title: 'payment gateway api - tgid not found',
				categoty: LOG_CATEGORIES.API_ERROR,
				methodName: 'fetchPaymentGateway',
			});
		}

		trackEvent({
			eventName: 'Payment Gateway API - Tracking',
			tourGroupId: ids.join(','),
			userCountry: userCountryCode,
			applePay: applePaySupport,
			gpay: googlePaySupport,
			tourCity,
			paymentGatewayURL: url,
			browserURL:
				typeof window !== 'undefined'
					? window.location.href
					: 'called from server',
		});

		return fetch(url, { headers: customHeaders })
			.then(response => response.json())
			.then(json => {
				const supportedPaymentMethods = [
					...(json?.supportedPaymentMethods || []),
				];
				const user = getUser(state);
				const paypalConfig = supportedPaymentMethods.filter(
					({ paymentMethod }) =>
						paymentMethod === PAYMENT_METHOD.PAYPAL,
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
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(
					'An error occurred while fetching payment gateway details',
					err,
				);
				notify.showNetworkError(err);
			});
	};
