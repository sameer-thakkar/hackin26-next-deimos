import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { SORT_MODE_KEY } from 'Constants/constants';

type TParams = {
	lang?: string;
	currencyParam?: string;
	cityCode?: string;
	sortType?: string;
	filterType?: string;
	limit?: string | number;
	offset?: string | number;
	subCategories?: (number | string)[];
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
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v3/cities/${cityCode}/product-cards/`;
	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		offset,
		limit,
		subcategories: subCategories?.join(',') || '',
		'sort-type': sortType,
		...(filterType && { 'filter-type': filterType }),
	})!}${currencyParam}`;

	return fetch(url).then(response => response.json());
};
