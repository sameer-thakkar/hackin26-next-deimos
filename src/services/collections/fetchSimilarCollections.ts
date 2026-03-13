import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	language?: string;
	currency?: string;
	limit?: number;
	secondaryCityCode?: string;
};

export const fetchSimilarCollections = async ({
	collectionId,
	language,
	currency,
	limit = 10,
	secondaryCityCode,
}: TParams) => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collections/${collectionId}/collection-cards`;

	const url = addQueryParamsToUrl(baseUrl, {
		limit: String(limit),
		...(language && { language: language.toUpperCase() }),
		...(currency && { currency }),
		...(secondaryCityCode && { 'secondary-city': secondaryCityCode }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
