import type { TCollection } from 'Zustand/entityTypes/collection';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	cityCode?: string;
	language?: string;
	currency?: string;
};

export const fetchCollectionById = async ({
	collectionId,
	cityCode,
	language = 'en',
	currency,
}: TParams): Promise<{
	result: { collection: TCollection };
}> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collections/${collectionId}/`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(cityCode && { 'secondary-city': cityCode }),
		...(currency && { currency }),
		...(language && { language: language.toUpperCase() }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
