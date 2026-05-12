import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchCityPageSections = async (
	cityCode: string,
	lang: string,
	platform: 'MOBILE_WEB' | 'DESKTOP_WEB',
	currencyParam?: string,
	options: RequestInit = {},
) => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/${cityCode}/sections/`;

	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		platform,
	})}${currencyParam ?? ''}`;

	return fetch(url, options).then(response => response.json());
};
