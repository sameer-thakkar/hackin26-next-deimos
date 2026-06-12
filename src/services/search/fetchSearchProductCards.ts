import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CUSTOM_HEADER } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

type TParams = {
	query: string;
	language: string;
	currencyParam?: string;
	city?: string;
	filterCities?: string[];
	filterSubcategoryIds?: (number | string)[];
	excludeCities?: string[];
	offset?: number | string;
	limit?: number | string;
	signal?: AbortSignal;
};

export const fetchSearchProductCards = async ({
	query,
	language,
	currencyParam = '',
	city,
	filterCities,
	filterSubcategoryIds,
	excludeCities,
	offset = 0,
	limit,
	signal,
}: TParams) => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/search/product-cards/`;
	const url = `${addQueryParamsToUrl(urlBase, {
		query,
		language,
		offset,
		...(limit !== undefined && { limit }),
		...(city && { city }),
		...(filterCities?.length && {
			'filter-cities': filterCities.join(','),
		}),
		...(filterSubcategoryIds?.length && {
			'filter-subcategory-ids': filterSubcategoryIds.join(','),
		}),
		...(excludeCities?.length && {
			'exclude-cities': excludeCities.join(','),
		}),
	})}${currencyParam}`;

	return fetch(url, {
		headers: {
			[CUSTOM_HEADER.SRP_REVAMP]: VARIANTS.TREATMENT,
		},
		signal,
	}).then(response => response.json());
};
