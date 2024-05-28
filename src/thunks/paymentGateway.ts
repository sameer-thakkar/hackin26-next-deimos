import { captureException as sendLogToSentry } from '@sentry/nextjs';

import { notify } from 'Components/common/notify';

import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import {
	getApplePaySupportType,
	getGooglePaySupportType,
} from 'Utils/paymentUtils';
import { getUser } from 'Utils/stateUtils';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';

import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { CUSTOM_HEADER, GOOGLE_PAY, PAYMENT_METHOD } from 'Constants/constants';

export const fetchPaymentGateway =
	({ id, lang = 'en', tourCity, userCountryCode, cookies }: any) =>
	async (dispatch: any, getState: any) => {
		const state = getState();
		const baseUrl = `${getApiBaseUrl()}/api/v3/payment-gateway/`;
		const langParam = getApiLanguageParameter(lang);
		const applePaySupport = await getApplePaySupportType(state);
		const googlePaySupport = await getGooglePaySupportType(cookies);
		const query = {
			tourGroupId: id,
			tourCity,
			...(userCountryCode && { userCountry: userCountryCode }),
			...(applePaySupport && { applePaySupport }),
			...(googlePaySupport && { googlePaySupport }),
		};
		const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
			sort: false,
		})}${langParam}`;

		const customHeaders = new Headers();
		customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);

		if (!id) {
			sendLogToSentry('payment gateway api - tgid not found', {
				extra: { query, url, customHeaders },
			});
		}

		return fetch(url, { headers: customHeaders })
			.then(response => response.json())
			.then(json => {
				const supportedPaymentMethods = [
					...(json?.supportedPaymentMethods || []),
				];
				const user = getUser(state);

				const googlePayPaymentMethodListingException =
					googlePaySupport === GOOGLE_PAY.SUPPORT_TYPE.ACTIVE &&
					supportedPaymentMethods?.length &&
					supportedPaymentMethods.shift().paymentMethod !==
						PAYMENT_METHOD.GOOGLE_PAY;

				if (googlePayPaymentMethodListingException) {
					sendLogToSentry(
						'supportedPaymentMethods exception - GOOGLE_PAY.SUPPORT_TYPE.ACTIVE',
						{
							extra: { request: query, response: json, user },
						},
					);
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
