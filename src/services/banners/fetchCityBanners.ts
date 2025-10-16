import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import type { BANNERS_PLATFORM } from 'Constants/constants';

export const fetchCityBanners = async (
	cityCode: string,
	platform: BANNERS_PLATFORM,
) => {
	const baseUrl = `${getApiCDNBaseUrlV2({})}/api/v2/banners/`;
	const url = addQueryParamsToUrl(baseUrl, {
		city: cityCode,
		'resource-type': 'HO_CITY_BANNER',
		platform: platform,
	});
	return fetch(url).then(response => response.json());
};
