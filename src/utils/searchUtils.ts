import type { ParsedUrlQuery } from 'querystring';

import { getFirstQueryValue, getWebPathString } from 'Utils/urlUtils';

import {
	DEFAULT_LANG,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_ENTITY_TYPE,
	WORLD_WIDE_CITY_CODE,
} from 'Constants/constants';

/**
 * Keeps `q` / `c` / `lang` aligned with the live URL on client navigations;
 * `pageProps.params` can lag GSSP or shallow routing.
 */
export const mergeSearchPageParamsFromRouter = (
	params: Record<string, unknown> | undefined,
	routerQuery: ParsedUrlQuery,
	isRouterReady: boolean,
): Record<string, unknown> => {
	const merged: Record<string, unknown> = { ...(params ?? {}) };
	if (!isRouterReady) {
		return merged;
	}
	if (routerQuery.q !== undefined) {
		merged.q = getFirstQueryValue(routerQuery.q) ?? '';
	}
	if (routerQuery.c !== undefined) {
		const c = getFirstQueryValue(routerQuery.c);
		if (c !== undefined) {
			merged.c = c;
		}
	}
	if (routerQuery.lang !== undefined) {
		const lang = getFirstQueryValue(routerQuery.lang);
		if (lang !== undefined) {
			merged.lang = lang;
		}
	}
	return merged;
};

const doesCityMatchesQuery = ({
	query,
	cityResult,
}: {
	query: string;
	cityResult: { displayName: string };
}) => {
	if (!cityResult) return false;

	const trimmedQuery = query.trim().toLowerCase();
	return (
		trimmedQuery.length > 2 &&
		cityResult.displayName.toLowerCase().startsWith(trimmedQuery)
	);
};

export const searchInputFocusHandler = ({
	searchInput,
	timeout,
}: {
	searchInput: HTMLElement;
	timeout: number;
}) => {
	// Fix for ios device - faking a input focus
	const input = document.createElement('input');
	input.style.position = 'fixed';
	input.style.top = '0';
	input.style.opacity = '0';
	input.autocomplete = 'off';

	window.document.body.appendChild(input);
	input.focus();

	setTimeout(() => {
		searchInput?.focus();
		window.document.body.removeChild(input);
	}, timeout);
};

const labelResults = ({
	arr,
	key = 'searchType',
	val,
}: {
	arr: Array<Object>;
	key?: string;
	val: string;
}) => {
	return arr.map(item => {
		(item as Record<string, unknown>)[key] = val;
		return item;
	});
};

const getCityCountryDescription = ({
	cityName,
	countryName,
}: {
	cityName?: string;
	countryName?: string;
}) => {
	if (!cityName && !countryName) return '';
	if (!cityName) return countryName;
	if (!countryName) return cityName;
	return `${cityName}, ${countryName}`;
};

export const getOrderedSearchGroups = <T>({
	cityResults,
	productResults,
	collectionResults,
	categoryResults = [] as T[],
	subcategoryResults = [] as T[],
	query,
}: {
	cityResults: T[];
	productResults: T[];
	collectionResults: T[];
	categoryResults?: T[];
	subcategoryResults?: T[];
	query: string;
}): { type: string; items: T[] }[] => {
	const doesCityQueryMatch = doesCityMatchesQuery({
		query,
		cityResult: cityResults?.[0] as { displayName: string },
	});

	const categoryGroups = [
		{ type: SEARCH_ENTITY_TYPE.CATEGORY, items: categoryResults },
		{ type: SEARCH_ENTITY_TYPE.SUBCATEGORY, items: subcategoryResults },
	];

	if (doesCityQueryMatch) {
		return [
			{ type: SEARCH_ENTITY_TYPE.CITY, items: cityResults },
			{ type: SEARCH_ENTITY_TYPE.PRODUCT, items: productResults },
			{ type: SEARCH_ENTITY_TYPE.COLLECTION, items: collectionResults },
			...categoryGroups,
		];
	}

	return [
		{ type: SEARCH_ENTITY_TYPE.PRODUCT, items: productResults },
		{ type: SEARCH_ENTITY_TYPE.COLLECTION, items: collectionResults },
		{ type: SEARCH_ENTITY_TYPE.CITY, items: cityResults },
		...categoryGroups,
	];
};

export const getCombinedSearchResults = ({
	rawSearchResults = [],
	topCitySearchCodeResults,
	topProductSearchCodeResults,
	topCollectionsSearchCodeResults,
	topCategorySearchCodeResults = [],
	topSubCategorySearchCodeResults = [],
	universalInputValue,
}: {
	rawSearchResults?: Array<{ type: string; values: Array<Object> }>;
	topCitySearchCodeResults: Array<Object>;
	topProductSearchCodeResults: Array<Object>;
	topCollectionsSearchCodeResults: Array<Object>;
	topCategorySearchCodeResults?: Array<Object>;
	topSubCategorySearchCodeResults?: Array<Object>;
	universalInputValue: string;
}) => {
	// Use backend order: flatten raw results preserving exact sequence
	const combinedResults: any[] = rawSearchResults.length
		? rawSearchResults.flatMap(({ type, values }) => {
				const searchType =
					SEARCH_ENTITY_TYPE[type as keyof typeof SEARCH_ENTITY_TYPE];
				if (!searchType) return [];
				return labelResults({ arr: values, val: searchType });
		  })
		: // Fallback for when rawSearchResults is not available (e.g., recent/nearby)
		  getOrderedSearchGroups({
				cityResults: labelResults({
					arr: topCitySearchCodeResults,
					val: SEARCH_ENTITY_TYPE.CITY,
				}),
				productResults: labelResults({
					arr: topProductSearchCodeResults,
					val: SEARCH_ENTITY_TYPE.PRODUCT,
				}),
				collectionResults: labelResults({
					arr: topCollectionsSearchCodeResults,
					val: SEARCH_ENTITY_TYPE.COLLECTION,
				}),
				categoryResults: labelResults({
					arr: topCategorySearchCodeResults,
					val: SEARCH_ENTITY_TYPE.CATEGORY,
				}),
				subcategoryResults: labelResults({
					arr: topSubCategorySearchCodeResults,
					val: SEARCH_ENTITY_TYPE.SUBCATEGORY,
				}),
				query: universalInputValue,
		  }).flatMap(g => g.items);

	combinedResults.forEach(results => {
		let pageHref, countryAndCityDescription;
		const { searchType, urlSlug, city, country, cityName, countryName } =
			results;

		const resolvedCountryName = country?.displayName || countryName;

		switch (searchType) {
			case SEARCH_ENTITY_TYPE.CITY:
				pageHref = urlSlug;
				countryAndCityDescription = resolvedCountryName;
				break;
			case SEARCH_ENTITY_TYPE.COLLECTION:
			case SEARCH_ENTITY_TYPE.PRODUCT:
			case SEARCH_ENTITY_TYPE.CATEGORY:
			case SEARCH_ENTITY_TYPE.SUBCATEGORY:
				pageHref = urlSlug;
				countryAndCityDescription = getCityCountryDescription({
					cityName: city?.displayName || cityName,
					countryName: resolvedCountryName,
				});
				break;
			default:
				pageHref = null;
				break;
		}
		results.countryAndCityDescription = countryAndCityDescription;
		results.pageHref = pageHref;
	});

	return combinedResults;
};

export const getSearchPageUrl = ({
	lang,
	query,
	currentCity,
}: {
	lang?: string | null;
	query: string;
	currentCity?: { displayName: string; name: string } | null;
}) => {
	const normalizedLang = lang?.toLowerCase();
	const citySlug = getWebPathString(
		currentCity?.name || WORLD_WIDE_CITY_CODE,
	);

	if (!normalizedLang || normalizedLang === DEFAULT_LANG) {
		return `/search?c=${citySlug}&q=${query}`;
	}

	return `/${normalizedLang}/search?c=${citySlug}&q=${query}`;
};

export const getSuggestionsLoadTime = (startTime: number) =>
	Date.now() - startTime + SEARCH_DEBOUNCE_DELAY;

export const normalizeSearchCityCode = (
	cityCode?: string | null,
): string | undefined => {
	if (!cityCode) return undefined;
	return cityCode.toUpperCase();
};
