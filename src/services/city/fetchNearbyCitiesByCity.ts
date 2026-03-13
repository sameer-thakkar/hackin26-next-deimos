import type { TCity } from 'Zustand/entityTypes/city';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { NEARBY_CITIES_DEFAULT_LIMIT } from 'Constants/constants';

type TParams = {
	cityCode: string;
	language?: string;
	limit?: number;
};

export const fetchNearbyCitiesByCity = async ({
	cityCode,
	language,
	limit = NEARBY_CITIES_DEFAULT_LIMIT,
}: TParams): Promise<{ cities: TCity[] }> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/city/${cityCode}/nearby-cities`;

	const url = addQueryParamsToUrl(baseUrl, {
		limit: String(limit),
		...(language && { language: language.toUpperCase() }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
