import { notify } from 'Components/common/notify';

import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import {
	getApplePaySupportType,
	getGooglePaySupportType,
} from 'Utils/paymentUtils';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';

import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { CUSTOM_HEADER, PAYPAL_FRAUD_PRONE_IDS } from 'Constants/constants';

export const fetchPaymentGateway =
	({
		tourCountry,
		userCountryCode,
		lang = 'en',
		cardBin,
		cookies,
		id,
	}: any) =>
	async (dispatch: any, getState: any) => {
		const enableGooglePay = userCountryCode !== 'IN'; // Disable Gpay for Indian Users

		// Blocking these TGIDs because they are prone to frauds
		const enablePayPal = !PAYPAL_FRAUD_PRONE_IDS.includes(id);

		const state = getState();
		const baseUrl = `${getApiBaseUrl()}/api/v2/payment-gateway/`;
		const langParam = getApiLanguageParameter(lang);
		const applePaySupport = await getApplePaySupportType(state);
		const googlePaySupport = await getGooglePaySupportType(cookies);
		const query = {
			tourCountry,
			...(cardBin && { cardBin }),
			...(applePaySupport && { applePaySupport }),
			...(enableGooglePay && googlePaySupport && { googlePaySupport }),
		};
		const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
			sort: false,
		})}${langParam}`;

		const customHeaders = new Headers();
		customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);

		return fetch(url, { headers: customHeaders })
			.then(response => response.json())
			.then(json => {
				const filtered = {
					...json,
					paymentMethodsInfo: json?.paymentMethodsInfo?.filter(
						({ paymentMethod }: any) => {
							return (
								enablePayPal ||
								paymentMethod !== 'PAYPAL_CHECKOUT'
							);
						},
					),
				};
				dispatch(setPaymentGatewayDetails(filtered, cardBin));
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
