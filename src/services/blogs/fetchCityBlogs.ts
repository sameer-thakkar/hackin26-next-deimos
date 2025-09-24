import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchCityBlogs = async (
	cityCode: string,
	lang: string,
	platform: 'MOBILE_WEB' | 'DESKTOP_WEB',
) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v3/cities/${cityCode}/blogs/`;

	const url = addQueryParamsToUrl(urlBase, {
		language: lang,
		platform,
	});

	return fetch(url).then(response => response.json());
};
