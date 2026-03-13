import type { TPoi } from 'Zustand/entityTypes/poi';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	tourgroupId: string;
	content?: boolean;
	location?: boolean;
	operatingSchedules?: boolean;
	language: string;
};

export const fetchPoiInfoByTourgroup = async ({
	tourgroupId,
	content = false,
	location = false,
	operatingSchedules = false,
	language,
}: TParams): Promise<{ pois: TPoi[] }> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v6/tour-groups/${tourgroupId}/pois`;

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
