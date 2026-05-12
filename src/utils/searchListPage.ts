import Router from 'next/router';
import { getCitiesMap, getCurrentCityCode } from 'Zustand/slices/cities/utils';

import { fetchSearchResults } from 'Thunks/search';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { trackEvent } from './analytics';
import PlatformUtils from './platformUtils';
import { getSearchSessionId } from './searchSession';
import {
	getFetchingStatusFromSearchResults,
	getSearchResults,
} from './stateUtils';
import { getApiString } from './urlUtils';

const getOwnPropsZState = (ownProps: any) => ownProps?.zState ?? {};

const backClick = () => {
	Router.back();
};

const isNoIndex = () => true;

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

const hasAvailableSearchResults = (searchResults: any) => {
	if (!searchResults) return false;
	const { products } = searchResults;
	if (!products) return false;
	const productHits = filterSearchResults(products?.hits);
	return productHits.length > 0;
};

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

const mapStateToProps = (state: any, ownProps: any) => {
	const queryParams = ownProps.params;
	const query = queryParams.q || '';
	const zState = getOwnPropsZState(ownProps);
	const currentCityCode = getCurrentCityCode(zState);
	const selectedCityCode =
		queryParams.c === 'worldwide'
			? ''
			: queryParams.c || currentCityCode || '';

	const cityCode = getApiString(selectedCityCode);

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

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'query' implicitly has an 'any' ty... Remove this comment to see the full error message
	onMountDispatch({ query, cityCode }) {
		if (query) {
			if (cityCode) {
				getOwnPropsZState(ownProps).loadCityDetail?.({
					cityCode,
					language: ownProps.params.lang,
				});
			}
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; lan... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					lang: ownProps.params.lang,
				}),
			);

			if (PlatformUtils.isDesktop()) {
				dispatch(
					// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; pro... Remove this comment to see the full error message
					fetchSearchResults({
						query,
						cityCode,
						productOnly: false,
						lang: ownProps.params.lang,
					}),
				);
			}
		}
	},
	// @ts-expect-error TS(7031): Binding element 'query' implicitly has an 'any' ty... Remove this comment to see the full error message
	showMorePressed({ query, cityCode, nextPageUrl, isWorldWideSearch }) {
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; nex... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					nextPageUrl,
					lang: ownProps.params.lang,
					isWorldWideSearch,
				}),
			);
		}
	},
	// @ts-expect-error TS(7031): Binding element 'query' implicitly has an 'any' ty... Remove this comment to see the full error message
	onUrlChange({ nextQuery: query, nextCityCode: cityCode }) {
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; lan... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					lang: ownProps.params.lang,
				}),
			);
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; cityCode: any; pro... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					cityCode,
					productOnly: false,
					lang: ownProps.params.lang,
				}),
			);
		}
	},
	// @ts-expect-error TS(7031): Binding element 'query' implicitly has an 'any' ty... Remove this comment to see the full error message
	onAddWorldWideProduct({ query }) {
		if (query) {
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ query: any; lang: any; isWorld... Remove this comment to see the full error message
				fetchSearchResults({
					query,
					lang: ownProps.params.lang,
					isWorldWideSearch: true,
				}),
			);
			if (PlatformUtils.isDesktop())
				dispatch(
					// @ts-expect-error TS(2345): Argument of type '{ query: any; productOnly: false... Remove this comment to see the full error message
					fetchSearchResults({
						query,
						productOnly: false,
						lang: ownProps.params.lang,
						isWorldWideSearch: true,
					}),
				);
		}
	},
});

export {
	filterSearchResults,
	getTotalUnavailableResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
};
