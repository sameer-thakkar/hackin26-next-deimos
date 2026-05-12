import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const getCurrencyListUrl = () =>
	`${getApiCDNBaseUrlV2()}/api/v1/currency/list`;

export const fetchCurrencyList = async () => {
	const url = getCurrencyListUrl();

	return fetch(url).then(response => response.json());
};
