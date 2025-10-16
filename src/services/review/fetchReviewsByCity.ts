import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	cityCode: string;
	limit?: number;
	offset?: number;
	lang: string;
};

export const fetchReviewsByCity = async ({
	cityCode,
	limit = 8,
	offset = 0,
	lang,
}: TParams) => {
	const apiCDNBaseUrl = getApiCDNBaseUrlV2({});
	const urlBase = `${apiCDNBaseUrl}/api/v3/cities/${cityCode}/reviews/`;
	const url = addQueryParamsToUrl(urlBase, {
		limit,
		offset,
		language: lang.toUpperCase(),
	})!;

	return fetch(url).then(response => response.json());
};
