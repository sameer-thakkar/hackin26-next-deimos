import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	language?: string;
	currency?: string;
};

/**
 * Fetches collection page section metadata from the v2 API.
 * This returns section information that can be used to determine
 * which product card APIs to call (by collection, category, subcategory, etc.)
 */
export const fetchCollectionPageSections = async ({
	collectionId,
	language,
	currency,
}: TParams) => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collection/${collectionId}/sections/`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(language && { language: language.toUpperCase() }),
		...(currency && { currency }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
