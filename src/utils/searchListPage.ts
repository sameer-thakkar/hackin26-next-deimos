import { getCitiesMap, getCurrentCityCode } from 'Zustand/slices/cities/utils';

import type {
	TSearchListDispatchArgs,
	TSearchListPageProps,
	TSearchListShowMoreArgs,
	TSearchListUrlChangeArgs,
	TSearchListZState,
} from 'Containers/common/searchListPage/types';

import { fetchSearchResults } from 'Thunks/search';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	SEARCH_PRIMARY_EXPERIENCES_LIMIT,
	SEARCH_SECONDARY_EXPERIENCES_LIMIT,
	WORLD_WIDE_CITY_CODE,
} from 'Constants/constants';

import { trackEvent } from './analytics';
import PlatformUtils from './platformUtils';
import { getSearchSessionId } from './searchSession';
import {
	getFetchingStatusFromSearchResults,
	getSearchResults,
} from './stateUtils';
import {
	getApiString,
	getFirstQueryValue,
	getQueryObjectFromUrl,
} from './urlUtils';

const getOwnPropsZState = (
	ownProps: TSearchListPageProps,
): TSearchListZState | Record<string, never> => ownProps?.zState ?? {};

const getCurrentSearchQuery = () => {
	if (typeof window === 'undefined') return '';

	return (
		getFirstQueryValue(getQueryObjectFromUrl(window.location.href).q) || ''
	);
};

const getSelectedSearchCityCode = (
	ownProps: TSearchListPageProps,
	zState: TSearchListZState | Record<string, never>,
) => {
	const queryCityCode = getFirstQueryValue(ownProps.params?.c);
	if (queryCityCode?.toLowerCase() === WORLD_WIDE_CITY_CODE) return '';

	const currentCityCode = getCurrentCityCode(zState);
	return getApiString(queryCityCode || currentCityCode || '');
};

const getTotalUnavailableResults = (products: any) => {
	let totalUnavailableResults = 0;
	products.forEach((product: any) => {
		const { isHidden, listingPrice } = product;
		if (isHidden || !listingPrice) {
			totalUnavailableResults++;
		}
	});
	return totalUnavailableResults;
};

const getListOfIds = (searchItems: any) => {
	if (!searchItems) {
		return [];
	}
	return searchItems?.hits
		.filter((x: any) => !x.isHidden)
		.map((product: any) => product?.id);
};

const getProductIds = (searchResults: any) => {
	if (!searchResults) {
		return [];
	}
	const { products } = searchResults;
	return getListOfIds(products);
};

const getCategoryIds = (searchResults: any) => {
	if (!searchResults) {
		return [];
	}
	const { collections } = searchResults;
	return getListOfIds(collections);
};

const getTotalSearchResults = (searchResults: any) => {
	if (!searchResults) {
		return 0;
	}
	return Object.values(searchResults)
		.filter(list => !!list)
		.reduce((count, list) => count + (list as any).length, 0);
};

const sendAnalyticsSearchEvents = (
	query: any,
	cityBasedSearchResults: any,
	worldWideSearchResults: any,
	cityCode: any,
	isMobile = false,
) => {
	const cityBasedExperiences = cityCode
		? getProductIds(cityBasedSearchResults)
		: [];
	const cityBasedCollections =
		cityCode && !isMobile ? getCategoryIds(cityBasedSearchResults) : [];
	const worldWideExperiences = getProductIds(worldWideSearchResults);
	const worldWideCollections = !isMobile
		? getCategoryIds(worldWideSearchResults)
		: [];
	const searchResults = {
		cityBasedExperiences,
		cityBasedCollections,
		worldWideExperiences,
		worldWideCollections,
	};
	const totalSearchResults = getTotalSearchResults(searchResults);
	trackEvent({
		eventName: ANALYTICS_EVENTS.SEARCH.RESULTS_PAGE_VIEWED,
		Query: query,
		NUMBER_OF_RESULTS: totalSearchResults,
		NUMBER_OF_CITY_EXPERIENCES: cityBasedExperiences.length,
		NUMBER_OF_CITY_COLLECTIONS: cityBasedCollections.length,
		NUMBER_OF_WORLDWIDE_EXPERIENCES: worldWideExperiences.length,
		NUMBER_OF_WORLDWIDE_COLLECTIONS: worldWideCollections.length,
		[ANALYTICS_PROPERTIES.SEARCH_SESSION_ID]: getSearchSessionId(),
		[ANALYTICS_PROPERTIES.PAGE_CITY_CODE]: cityCode || null,
		[ANALYTICS_PROPERTIES.SUGGESTIONS]: JSON.stringify([
			...cityBasedExperiences,
			...cityBasedCollections,
			...worldWideExperiences,
			...worldWideCollections,
		]),
	});
};

const filterSearchResults = (result: any) =>
	result.filter((x: any) => !x.isHidden);

export const checkSearchListResults = (
	cityBased: any,
	worldWide: any,
	cityCode: any,
) => {
	const { products, collections } = worldWide ?? {};
	const { hits: worldWideProductHits } = products ?? {};
	const { hits: worldWideCollectionHits } = collections ?? {};
	let cityHits = false;

	if (cityCode) {
		const { products, collections } = cityBased ?? {};
		const { hits: cityProductHits } = products ?? {};
		const { hits: cityCollectionHits } = collections ?? {};

		cityHits = cityProductHits?.length || cityCollectionHits?.length;
	}
	return (
		!!cityHits ||
		!!worldWideProductHits?.length ||
		!!worldWideCollectionHits?.length
	);
};

const hasSearchResults = (searchResults: any) =>
	searchResults && searchResults?.products;

const haveSearchResultsLoaded = ({
	cityBasedSearchResults,
	worldWideSearchResults,
	isFetchingCityBasedResults,
	isFetchingWorldWideResults,
	cityCode,
}: any) => {
	if (!cityCode) {
		return (
			!isFetchingWorldWideResults &&
			hasSearchResults(worldWideSearchResults)
		);
	}

	return (
		!isFetchingCityBasedResults &&
		!isFetchingWorldWideResults &&
		hasSearchResults(cityBasedSearchResults) &&
		hasSearchResults(worldWideSearchResults)
	);
};

const mapStateToProps = (state: any, ownProps: TSearchListPageProps) => {
	const queryParams = ownProps.params ?? {};
	const query = getFirstQueryValue(queryParams.q) || '';
	const zState = getOwnPropsZState(ownProps);
	const cityCode = getSelectedSearchCityCode(ownProps, zState);

	let cityBasedSearchResults = null;
	if (cityCode)
		cityBasedSearchResults = getSearchResults(state, query, cityCode);

	const isDesktop = PlatformUtils.isDesktop();

	// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
	const worldWideSearchResults = getSearchResults(state, query);
	const isFetchingCityBasedResults =
		getFetchingStatusFromSearchResults(state, query, true, cityCode) ||
		(isDesktop &&
			getFetchingStatusFromSearchResults(
				state,
				query,
				false,
				cityCode,
			)) ||
		false;
	const isFetchingWorldWideResults =
		// @ts-expect-error TS(2554): Expected 4 arguments, but got 3.
		getFetchingStatusFromSearchResults(state, query, true) ||
		(isDesktop &&
			// @ts-expect-error TS(2554): Expected 4 arguments, but got 3.
			getFetchingStatusFromSearchResults(state, query, false)) ||
		false;
	return {
		query,
		cityCode,
		cityBasedSearchResults,
		citiesMap: getCitiesMap(zState),
		isFetchingCityBasedResults,
		worldWideSearchResults,
		isFetchingWorldWideResults,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: TSearchListPageProps) => ({
	onMountDispatch({ query, cityCode }: TSearchListDispatchArgs) {
		const lang = ownProps.params?.lang;
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; lan... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					lang,
					limit: SEARCH_PRIMARY_EXPERIENCES_LIMIT,
				}),
			);

			if (PlatformUtils.isDesktop()) {
				dispatch(
					// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; pro... Remove this comment to see the full error message
					fetchSearchResults({
						query,
						cityCode,
						productOnly: false,
						lang,
					}),
				);
			}
		}
	},
	showMorePressed({
		query,
		cityCode,
		nextPageUrl,
		isWorldWideSearch,
	}: TSearchListShowMoreArgs) {
		const lang = ownProps.params?.lang;
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; nex... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					nextPageUrl,
					lang,
					isWorldWideSearch,
				}),
			);
		}
	},
	onUrlChange({
		nextQuery: query,
		nextCityCode: cityCode,
	}: TSearchListUrlChangeArgs) {
		const lang = ownProps.params?.lang;
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; lan... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					lang,
					limit: SEARCH_PRIMARY_EXPERIENCES_LIMIT,
				}),
			);
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; pro... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					productOnly: false,
					lang,
				}),
			);
		}
	},
	onAddWorldWideProduct({
		query,
		cityHasResults = true,
	}: {
		query: string;
		cityHasResults?: boolean;
	}) {
		const lang = ownProps.params?.lang;
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; lang: any; isWorld... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					lang,
					isWorldWideSearch: true,
					// When the city search returns nothing, worldwide becomes the
					// primary (split) section, so fetch the larger primary limit.
					limit: cityHasResults
						? SEARCH_SECONDARY_EXPERIENCES_LIMIT
						: SEARCH_PRIMARY_EXPERIENCES_LIMIT,
				}),
			);
			if (PlatformUtils.isDesktop())
				dispatch(
					// @ts-expect-error TS(2345): Argument of type '{ query: any; productOnly: false... Remove this comment to see the full error message
					fetchSearchResults({
						query,
						productOnly: false,
						lang,
						isWorldWideSearch: true,
					}),
				);
		}
	},
});

export {
	filterSearchResults,
	getCurrentSearchQuery,
	getTotalUnavailableResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
};
