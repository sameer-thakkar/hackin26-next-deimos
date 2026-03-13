import type { TReview } from 'Zustand/entityTypes/review';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	language: string;
	secondaryCity?: string;
	limit?: number;
	offset?: number;
};

export const fetchReviewsByCollection = async ({
	collectionId,
	language,
	secondaryCity,
	limit = 8,
	offset = 0,
}: TParams): Promise<{
	result: { reviews: { items: TReview[]; total: number } };
}> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collections/${collectionId}/reviews`;

	const url = addQueryParamsToUrl(baseUrl, {
		limit,
		offset,
		language: language.toUpperCase(),
		...(secondaryCity && {
			'secondary-city': secondaryCity,
		}),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
