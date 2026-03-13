import type { TMediaResourceType } from 'Zustand/entityTypes/product';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	AUTOMATED_PRODUCT_RANKING_VERSION,
	QUERY_PARAM,
	SORT_MODE_KEY,
} from 'Constants/constants';

type TParams = {
	lang: string;
	currencyParam: string;
	sortType?: string;
	limit?: string | number;
	offset?: string | number;
	collectionId?: string;
	secondaryCityCode?: string;
	mediaResourceType?: TMediaResourceType;
};

export const fetchEntertainmentCollectionsMoreShowsProductCards = async ({
	lang,
	currencyParam,
	collectionId = '',
	limit,
	offset = 0,
	sortType = SORT_MODE_KEY.POPULARITY,
	secondaryCityCode,
	mediaResourceType,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collections/${collectionId}/more-shows/product-cards/`;

	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		offset,
		limit,
		[QUERY_PARAM.SORT_TYPE]: sortType,
		[QUERY_PARAM.SRC_VERSION]: AUTOMATED_PRODUCT_RANKING_VERSION,
		...(secondaryCityCode && { 'secondary-city': secondaryCityCode }),
		...(mediaResourceType && {
			[QUERY_PARAM.MEDIA_RESOURCE_TYPE]: mediaResourceType,
		}),
	})!}${currencyParam}`;

	return fetch(url).then(response => response.json());
};
