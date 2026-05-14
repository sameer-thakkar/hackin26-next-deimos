import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { DEFAULT_LANG } from 'Constants/constants';

type TParams = {
	lang?: string;
	cityCode?: string;
	platform?: 'DESKTOP' | 'WEB';
	options?: RequestInit;
};

export const fetchCityByCode = async ({
	lang,
	cityCode = '',
	platform,
	options = {},
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/${cityCode}/`;
	const url = addQueryParamsToUrl(urlBase, {
		language: lang || DEFAULT_LANG,
		platform: platform || (PlatformUtils.isDesktop() ? 'DESKTOP' : 'WEB'),
	});

	return fetch(url, options).then(response => response.json());
};
