import type { TCity } from 'Zustand/entityTypes/city';

import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	cityId: number | string;
	language?: string;
	platform?: 'DESKTOP' | 'WEB';
	options?: RequestInit;
};

type TCityByIdResponse = {
	result?: {
		city?: TCity;
	};
};

export const fetchCityById = async ({
	cityId,
	language,
	platform,
	options = {},
}: TParams): Promise<TCity | undefined> => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/id/${cityId}/`;
	const url = addQueryParamsToUrl(urlBase, {
		...(language ? { language } : {}),
		platform: platform || (PlatformUtils.isDesktop() ? 'DESKTOP' : 'WEB'),
	});

	const response = await fetch(url, options);
	const data = (await response.json()) as TCityByIdResponse;
	return data?.result?.city;
};
