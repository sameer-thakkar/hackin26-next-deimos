import { getWebPathString } from 'Utils/urlUtils';

import { SEARCH_DEBOUNCE_DELAY, SEARCH_ENTITY_TYPE } from 'Constants/constants';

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

const labelResults = ({ arr, key = 'searchType', val }: any) => {
	return arr.map((item: any) => {
		item[key] = val;
		return item;
	});
};

const getCityCountryDescription = ({ cityName, countryName }: any) =>
	`${cityName}${countryName ? `, ${countryName}` : ''}`;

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
	topCitySearchCodeResults,
	topProductSearchCodeResults,
	topCollectionsSearchCodeResults,
	universalInputValue,
}: {
	topCitySearchCodeResults: Array<Object>;
	topProductSearchCodeResults: Array<Object>;
	topCollectionsSearchCodeResults: Array<Object>;
	universalInputValue: string;
}) => {
	const collectionResults = labelResults({
		arr: topCollectionsSearchCodeResults,
		val: SEARCH_ENTITY_TYPE.COLLECTION,
	});
	const productResults = labelResults({
		arr: topProductSearchCodeResults,
		val: SEARCH_ENTITY_TYPE.PRODUCT,
	});
	const cityResults = labelResults({
		arr: topCitySearchCodeResults,
		val: SEARCH_ENTITY_TYPE.CITY,
	});

	const orderedGroups = getOrderedSearchGroups({
		cityResults,
		productResults,
		collectionResults,
		query: universalInputValue,
	});
	const combinedResults: any[] = orderedGroups.flatMap(g => g.items);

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
	lang: string;
	query: string;
	currentCity?: { displayName: string; name: string } | null;
}) => {
	return `${lang ? `/${lang}` : ''}/search?q=${query}&c=${getWebPathString(
		currentCity?.name || 'worldwide',
	)}`;
};

export const getSuggestionsLoadTime = (startTime: number) =>
	Date.now() - startTime + SEARCH_DEBOUNCE_DELAY;
