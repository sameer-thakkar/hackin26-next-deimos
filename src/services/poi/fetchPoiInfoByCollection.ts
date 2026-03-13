import type { TPoi } from 'Zustand/entityTypes/poi';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	content?: boolean;
	location?: boolean;
	operatingSchedules?: boolean;
	language: string;
};

export const fetchPoiInfoByCollection = async ({
	collectionId,
	content = false,
	location = false,
	operatingSchedules = false,
	language,
}: TParams): Promise<{ pois: TPoi[]; collectionId: number }> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v1/collection/${collectionId}/pois`;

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
