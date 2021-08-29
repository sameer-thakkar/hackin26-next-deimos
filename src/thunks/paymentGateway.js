import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import fetch from 'Utils/fetchWrapper';
import {
	getApiCDNBaseUrl,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';
import { error } from 'Utils/logUtils';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import { notify } from 'Components/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchPaymentGateway = ({ tourCountry, lang = 'en', cardBin }) => (
	dispatch,
	getState,
) => {
	const baseUrl = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/payment-gateway/`;
	const langParam = getApiLanguageParameter(lang);
	const query = { tourCountry, ...(cardBin && { cardBin }) };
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
				'An error occured while fetching payment gateway details',
				err,
			);
			notify.showNetworkError(err);
		});
};
