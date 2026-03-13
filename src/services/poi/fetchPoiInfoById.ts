import type { TPoi } from 'Zustand/entityTypes/poi';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	poiId: string;
	content?: boolean;
	location?: boolean;
	operatingSchedules?: boolean;
	language: string;
};

export const fetchPoiInfoById = async ({
	poiId,
	content = false,
	location = false,
	operatingSchedules = false,
	language,
}: TParams): Promise<{ poi: TPoi }> => {
	const baseUrl = `${getApiCDNBaseUrlV2({})}/api/v1/pois/${poiId}`;

	const url = addQueryParamsToUrl(baseUrl, {
		content,
		location,
		operatingSchedules,
		language: language.toUpperCase(),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
