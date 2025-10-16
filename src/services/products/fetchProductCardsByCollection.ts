import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	AUTOMATED_PRODUCT_RANKING_VERSION,
	SORT_MODE_KEY,
} from 'Constants/constants';

type TParams = {
	lang: string;
	currencyParam: string;
	sortType?: string;
	limit?: string | number;
	offset?: string | number;
	collectionId?: string;
};

export const fetchProductCardsByCollection = async ({
	lang,
	currencyParam,
	collectionId = '',
	limit,
	offset = 0,
	sortType = SORT_MODE_KEY.POPULARITY,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collections/${collectionId}/product-cards/`;
	const url = `${addQueryParamsToUrl(urlBase, {
		language: lang,
		offset,
		limit,
		'sort-type': sortType,
		'src-version': AUTOMATED_PRODUCT_RANKING_VERSION,
	})!}${currencyParam}`;

	return fetch(url).then(response => response.json());
};
