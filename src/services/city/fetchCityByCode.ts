import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	lang?: string;
	cityCode?: string;
	options?: RequestInit;
};

export const fetchCityByCode = async ({
	lang,
	cityCode = '',
	options = {},
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2({})}/api/v3/cities/${cityCode}`;
	const url = addQueryParamsToUrl(urlBase, {
		language: lang,
	});

	return fetch(url, options).then(response => response.json());
};
