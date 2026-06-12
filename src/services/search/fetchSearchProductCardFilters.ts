import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CUSTOM_HEADER } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

type TParams = {
	query: string;
	language: string;
	currencyParam?: string;
	city?: string;
};

export const fetchSearchProductCardFilters = async ({
	query,
	language,
	currencyParam = '',
	city,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/search/product-card-filters/`;
	const url = `${addQueryParamsToUrl(urlBase, {
		query,
		language,
		...(city && { city }),
	})}${currencyParam}`;

	return fetch(url, {
		headers: {
			[CUSTOM_HEADER.SRP_REVAMP]: VARIANTS.TREATMENT,
		},
	}).then(response => response.json());
};
