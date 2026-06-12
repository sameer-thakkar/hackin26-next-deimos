import type { NextRouter } from 'next/router';
import type { ParsedUrlQuery } from 'querystring';

import { parseCsv } from 'Utils/csvUtils';
import { getApiString, getFirstQueryValue } from 'Utils/urlUtils';

import { WORLD_WIDE_CITY_CODE } from 'Constants/constants';

import {
	FILTER_CITIES_QUERY_KEY,
	FILTER_SUBCATEGORY_IDS_QUERY_KEY,
} from './constants';
import type { TFilterSelections } from './types';

export const normalizeContextCityCode = (
	cityCode?: string | null,
): string | undefined => {
	if (!cityCode) return undefined;
	if (cityCode.toLowerCase() === WORLD_WIDE_CITY_CODE) return undefined;
	return getApiString(cityCode);
};

/**
 * Parses `filter-cities` and `filter-subcategory-ids` CSV values out of the
 * router query so deep-links and refreshes preserve the filter state.
 */
export const getInitialFilterSelections = (
	routerQuery: ParsedUrlQuery,
): TFilterSelections => ({
	selectedCityCodes: parseCsv(
		getFirstQueryValue(routerQuery[FILTER_CITIES_QUERY_KEY]),
	),
	selectedSubcategoryIds: parseCsv(
		getFirstQueryValue(routerQuery[FILTER_SUBCATEGORY_IDS_QUERY_KEY]),
	),
});

/**
 * Writes the selected filters back into the URL via shallow routing so the
 * URL is shareable and reflects the visible filter state. Omits keys when
 * empty so the URL stays clean.
 */
export const pushFilterSelectionsToUrl = (
	router: NextRouter,
	{
		selectedCityCodes,
		selectedSubcategoryIds,
	}: {
		selectedCityCodes: string[];
		selectedSubcategoryIds: (number | string)[];
	},
) => {
	const nextQuery = { ...router.query };

	if (selectedCityCodes.length) {
		nextQuery[FILTER_CITIES_QUERY_KEY] = selectedCityCodes.join(',');
	} else {
		delete nextQuery[FILTER_CITIES_QUERY_KEY];
	}

	if (selectedSubcategoryIds.length) {
		nextQuery[FILTER_SUBCATEGORY_IDS_QUERY_KEY] = selectedSubcategoryIds
			.map(String)
			.join(',');
	} else {
		delete nextQuery[FILTER_SUBCATEGORY_IDS_QUERY_KEY];
	}

	router.replace({ pathname: router.pathname, query: nextQuery }, undefined, {
		shallow: true,
		scroll: false,
	});
};
