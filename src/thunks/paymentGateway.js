import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';
import { error } from 'Utils/logUtils';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import { notify } from 'Components/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { getApplePaySupportType } from 'Utils/paymentUtils';

export const fetchPaymentGateway =
	({ tourCountry, lang = 'en', cardBin }) =>
	async (dispatch, getState) => {
		const state = getState();
		const baseUrl = `${getApiBaseUrl()}/api/v2/payment-gateway/`;
		const langParam = getApiLanguageParameter(lang);
		const applePaySupport = await getApplePaySupportType(state);
		const query = {
			tourCountry,
			...(cardBin && { cardBin }),
			...(applePaySupport && { applePaySupport }),
		};
		const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
			sort: false,
		})}${langParam}`;

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(setPaymentGatewayDetails(json, cardBin));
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
