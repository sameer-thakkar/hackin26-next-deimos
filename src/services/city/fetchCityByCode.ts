import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { DEFAULT_LANG } from 'Constants/constants';

type TParams = {
	lang?: string;
	cityCode?: string;
	cityId?: number | string | null;
	platform?: 'DESKTOP' | 'WEB';
	options?: RequestInit;
};

const getValidCityId = (cityId: unknown): number | undefined => {
	const parsedCityId = Number(cityId);
	return Number.isFinite(parsedCityId) && parsedCityId > 0
		? parsedCityId
		: undefined;
};

export const fetchCityByCode = async ({
	lang,
	cityCode = '',
	cityId: cityIdFromUrl,
	platform,
	options = {},
}: TParams) => {
	const resolvedPlatform =
		platform || (PlatformUtils.isDesktop() ? 'DESKTOP' : 'WEB');
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/${cityCode}/`;
	const url = addQueryParamsToUrl(urlBase, {
		language: lang || DEFAULT_LANG,
		platform: resolvedPlatform,
	});

	const response = await fetch(url, options);
	const data = await response.json();
	const city = data?.result?.city;
	const fallbackCityId = getValidCityId(cityIdFromUrl);

	if (city && !getValidCityId(city.id) && fallbackCityId) {
		return {
			...data,
			result: {
				...data.result,
				city: {
					...city,
					id: fallbackCityId,
				},
			},
		};
	}

	return data;
};
