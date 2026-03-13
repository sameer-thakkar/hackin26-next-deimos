import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	cityCode: string;
	subCategoryId: string;
	language?: string;
	currency?: string;
	limit?: number;
	platform?: 'DESKTOP' | 'WEB';
};

export const fetchNearbyCollectionsByCityAndSubcategory = async ({
	cityCode,
	subCategoryId,
	language,
	currency,
	limit = 10,
	platform,
}: TParams) => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v3/cities/${cityCode}/subcategories/${subCategoryId}/collection-cards`;

	const platformValue =
		platform || (PlatformUtils.isDesktop() ? 'DESKTOP' : 'WEB');

	const url = addQueryParamsToUrl(baseUrl, {
		platform: platformValue,
		...(currency && { currency }),
		...(language && { language: language.toUpperCase() }),
		...(limit !== undefined && { limit: String(limit) }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
