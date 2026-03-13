import type { TMediaResourceType } from 'Zustand/entityTypes/product';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { QUERY_PARAM, SORT_MODE_KEY } from 'Constants/constants';

type TParams = {
	lang?: string;
	currencyParam?: string;
	cityCode?: string;
	sortType?: string;
	filterType?: string;
	limit?: string | number;
	offset?: string | number;
	subCategories?: (number | string)[];
	mediaResourceType?: TMediaResourceType;
};

export const fetchProductCardsByCityCode = async ({
	lang,
	cityCode = '',
	currencyParam,
	limit,
	offset,
	sortType = SORT_MODE_KEY.POPULARITY,
	filterType = '',
	subCategories = [],
	mediaResourceType,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v3/cities/${cityCode}/product-cards/`;
	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		offset,
		limit,
		subcategories: subCategories?.join(',') || '',
		[QUERY_PARAM.SORT_TYPE]: sortType,
		...(filterType && { 'filter-type': filterType }),
		...(mediaResourceType && {
			[QUERY_PARAM.MEDIA_RESOURCE_TYPE]: mediaResourceType,
		}),
	})!}${currencyParam}`;

	return fetch(url).then(response => response.json());
};
