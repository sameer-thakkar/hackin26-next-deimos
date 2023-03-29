import Router from 'next/router';

import { fetchSearchResults } from 'Thunks/search';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

import { trackEvent } from './analytics';
import {
	getCitiesMap,
	getFetchingStatusFromSearchResults,
	getSearchResults,
} from './stateUtils';
import { getApiString } from './urlUtils';

const backClick = () => {
	Router.back();
};

const isNoIndex = () => true;

const getTotalUnavailableResults = products => {
	let totalUnavailableResults = 0;
	products.forEach(product => {
		const { isHidden, listingPrice } = product;
		if (isHidden || !listingPrice) {
			totalUnavailableResults++;
		}
	});
	return totalUnavailableResults;
};
export const checkIfSearchPage = currentPage =>
	currentPage === PAGE_TYPE.SEARCH;

const getListOfIds = searchItems => {
	if (!searchItems) {
		return [];
	}
	return searchItems?.hits
		.filter(x => !x.isHidden)
		.map(product => product?.id);
};

const getProductIds = searchResults => {
	if (!searchResults) {
		return [];
	}
	const { products } = searchResults;
	return getListOfIds(products);
};

const getCategoryIds = searchResults => {
	if (!searchResults) {
		return [];
	}
	const { collections } = searchResults;
	return getListOfIds(collections);
};

const getTotalSearchResults = searchResults => {
	if (!searchResults) {
		return 0;
	}
	return Object.values(searchResults)
		.filter(list => !!list)
		.reduce((count, list) => count + list.length, 0);
};

const sendAnalyticsSearchEvents = (
	query,
	cityBasedSearchResults,
	worldWideSearchResults,
	cityCode,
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
	});
};

const filterSearchResults = result => result.filter(x => !x.isHidden);

const hasAvailableSearchResults = searchResults => {
	if (!searchResults) return false;
	const { products } = searchResults;
	if (!products) return false;
	const productHits = filterSearchResults(products?.hits);
	return productHits.length > 0;
};

export const checkSearchListResults = (cityBased, worldWide, cityCode) => {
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

const hasSearchResults = searchResults =>
	searchResults && searchResults?.products;

const haveSearchResultsLoaded = ({
	cityBasedSearchResults,
	worldWideSearchResults,
	isFetchingCityBasedResults,
	isFetchingWorldWideResults,
	cityCode,
}) => {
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

const mapStateToProps = (state, ownProps) => {
	const queryParams = ownProps.params;
	const query = queryParams.q || '';
	const cityCode = getApiString(
		queryParams.c || state?.city?.currentCityCode || '',
	);

	let cityBasedSearchResults = null;
	if (cityCode)
		cityBasedSearchResults = getSearchResults(state, query, cityCode);

	const worldWideSearchResults = getSearchResults(state, query);
	const isFetchingCityBasedResults =
		getFetchingStatusFromSearchResults(state, query, true, cityCode) ||
		getFetchingStatusFromSearchResults(state, query, false, cityCode) ||
		false;
	const isFetchingWorldWideResults =
		getFetchingStatusFromSearchResults(state, query, true) ||
		getFetchingStatusFromSearchResults(state, query, false) ||
		false;
	return {
		query,
		cityCode,
		cityBasedSearchResults,
		citiesMap: getCitiesMap(state),
		isFetchingCityBasedResults,
		worldWideSearchResults,
		isFetchingWorldWideResults,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ query, cityCode }) {
		if (query) {
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					lang: ownProps.params.lang,
				}),
			);
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					productOnly: false,
					lang: ownProps.params.lang,
				}),
			);
		}
	},
	showMorePressed({ query, cityCode, nextPageUrl, isWorldWideSearch }) {
		if (query) {
			dispatch(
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
	onUrlChange({ nextQuery: query, nextCityCode: cityCode }) {
		if (query) {
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					lang: ownProps.params.lang,
				}),
			);
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					productOnly: false,
					lang: ownProps.params.lang,
				}),
			);
		}
	},
	onAddWorldWideProduct({ query }) {
		if (query) {
			dispatch(
				fetchSearchResults({
					query,
					lang: ownProps.params.lang,
					isWorldWideSearch: true,
				}),
			);
			dispatch(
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
	backClick,
	filterSearchResults,
	getTotalUnavailableResults,
	hasAvailableSearchResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	isNoIndex,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
};
