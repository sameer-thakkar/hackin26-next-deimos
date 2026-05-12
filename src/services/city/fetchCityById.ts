import type { TCity } from 'Zustand/entityTypes/city';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	cityId: number | string;
	language?: string;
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
	options = {},
}: TParams): Promise<TCity | undefined> => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/id/${cityId}/`;
	const url = addQueryParamsToUrl(urlBase, {
		...(language ? { language } : {}),
	});

	const response = await fetch(url, options);
	const data = (await response.json()) as TCityByIdResponse;
	return data?.result?.city;
};
