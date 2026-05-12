import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { DEFAULT_LANG } from 'Constants/constants';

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
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/${cityCode}/`;
	const url = addQueryParamsToUrl(urlBase, {
		language: lang || DEFAULT_LANG,
	});

	return fetch(url, options).then(response => response.json());
};
