import type { TReview } from '@headout/espeon/types';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	limit?: number;
	language: string;
};

type TGlobalReviewsApiResponse = {
	result: {
		reviews: {
			items: TReview[];
			total: number;
		};
	};
};

export const fetchGlobalReviews = async ({
	limit = 10,
	language,
}: TParams): Promise<TGlobalReviewsApiResponse> => {
	const apiCDNBaseUrl = getApiCDNBaseUrlV2({});
	const urlBase = `${apiCDNBaseUrl}/api/v2/review/global/`;
	const url = addQueryParamsToUrl(urlBase, {
		limit: limit.toString(),
		language: language.toUpperCase(),
	})!;

	return fetch(url).then(response => response.json());
};
