import type { TMediaResourceType } from 'Zustand/entityTypes/product';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	QUERY_PARAM,
	SORT_MODE_KEY,
	TOP_EXPERIENCES_CARDS_COUNT,
} from 'Constants/constants';

type TParams = {
	lang: string;
	currencyParam: string;
	limit?: string | number;
	cityCode?: string;
	sortType?: string;
	mediaResourceType?: TMediaResourceType;
};

export const fetchRecommendedProductCardsByCity = async ({
	lang,
	currencyParam,
	cityCode,
	limit,
	sortType = SORT_MODE_KEY.RECOMMENDED,
	mediaResourceType,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v6/tour-groups/list-by/city/${cityCode}/`;

	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		limit: String(limit || TOP_EXPERIENCES_CARDS_COUNT),
		[QUERY_PARAM.SORT_TYPE]: sortType,
		...(mediaResourceType && {
			[QUERY_PARAM.MEDIA_RESOURCE_TYPE]: mediaResourceType,
		}),
	})}${currencyParam}`;
	const response = await fetch(url);
	return response.json();
};
