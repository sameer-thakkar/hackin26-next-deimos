import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CUSTOM_HEADER } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

type TParams = {
	query: string;
	language: string;
	currencyParam?: string;
	city?: string;
	offset?: number | string;
	limit?: number | string;
};

export const fetchSearchCollectionCards = async ({
	query,
	language,
	currencyParam = '',
	city,
	offset = 0,
	limit,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/search/collection-cards/`;
	const url = `${addQueryParamsToUrl(urlBase, {
		query,
		language,
		offset,
		...(limit !== undefined && { limit }),
		...(city && { city }),
	})}${currencyParam}`;

	return fetch(url, {
		headers: {
			[CUSTOM_HEADER.SRP_REVAMP]: VARIANTS.TREATMENT,
		},
	}).then(response => response.json());
};
