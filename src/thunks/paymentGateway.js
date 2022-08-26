import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';
import { error } from 'Utils/logUtils';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import { notify } from 'Components/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApplePaySupportType,
	getGooglePaySupportType,
} from 'Utils/paymentUtils';
import { CUSTOM_HEADER } from 'Constants/constants';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

export const fetchPaymentGateway =
	({ tourCountry, lang = 'en', cardBin, cookies, id }) =>
	async (dispatch, getState) => {
		const enableGooglePay =
			getABTestingVariant(EXPERIMENT_NAMES.GOOGLE_PAY, cookies) ===
				VARIANTS.ENABLE_GOOGLE_PAY ||
			cookies['show-gpay-ck'] === 'true';

		// Blocking these TGIDs because they are prone to frauds
		const enablePayPal = !['10209', '10338', '3394'].includes(id);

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
						({ paymentMethod }) => {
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
