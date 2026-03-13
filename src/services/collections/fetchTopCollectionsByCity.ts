import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

type TParams = {
	cityCode?: string;
	language?: string;
	currency?: string;
	limit?: number;
	categoryId?: string;
	subCategoryId?: string;
	personaAffinityId?: number;
};

export const fetchTopCollectionsByCity = async ({
	cityCode = GLOBAL_CITY_CODE,
	language,
	currency,
	limit = 20,
	categoryId,
	subCategoryId,
	personaAffinityId,
}: TParams) => {
	const baseUrl = `${getApiCDNBaseUrlV2({})}/api/v1/collection/top/list/`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(cityCode && cityCode !== GLOBAL_CITY_CODE && { city: cityCode }),
		...(currency && { currency }),
		...(language && { language: language.toUpperCase() }),
		...(limit !== undefined && { limit: String(limit) }),
		...(categoryId && { categoryId }),
		...(subCategoryId && { subCategoryId }),
		...(personaAffinityId !== undefined && {
			personaAffinityId: String(personaAffinityId),
		}),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
