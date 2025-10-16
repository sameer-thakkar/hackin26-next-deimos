import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	SORT_MODE_KEY,
	TOP_EXPERIENCES_CARDS_COUNT,
} from 'Constants/constants';

type TParams = {
	lang: string;
	currencyParam: string;
	limit?: string | number;
	cityCode?: string;
	sortType?: string;
};

export const fetchRecommendedProductCardsByCity = async ({
	lang,
	currencyParam,
	cityCode,
	limit,
	sortType = SORT_MODE_KEY.RECOMMENDED,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v6/tour-groups/list-by/city/${cityCode}/`;

	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		limit: String(limit || TOP_EXPERIENCES_CARDS_COUNT),
		'sort-type': sortType,
	})}${currencyParam}`;
	const response = await fetch(url);
	return response.json();
};
