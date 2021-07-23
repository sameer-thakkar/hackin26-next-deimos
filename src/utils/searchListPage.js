import Router from 'next/router';
import { SEARCH_EVENT } from 'Constants/constants';
import {
	getCitiesMap,
	getFetchingStatusFromSearchResults,
	getSearchResults,
} from './stateUtils';
import { fetchSearchResults } from 'Thunks/search';
import { getApiString } from './urlUtils';
import { trackEvent } from './analytics';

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

const getListOfIds = searchItems => {
	if (!searchItems) {
		return [];
	}
	return searchItems
		.get('hits')
		.filter(x => !x.isHidden)
		.map(product => product.get('id'))
		.toArray();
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
		eventName: 'Search Results Viewed',
		Query: query,
		'Number of Results': totalSearchResults,
		'Number of City based Experiences': cityBasedExperiences.length,
		'Number of City based Collections': cityBasedCollections.length,
		'Number of Worldwide based Experiences': worldWideExperiences.length,
		'Number of Worldwide based Collections': worldWideCollections.length,
	});
};

const filterSearchResults = result => result.filter(x => !x.isHidden);

const hasAvailableSearchResults = searchResults => {
	if (!searchResults) return false;
	const { products } = searchResults;
	if (!products) return false;
	const productHits = filterSearchResults(products.get('hits'));
	return productHits.size > 0;
};

const hasSearchResults = searchResults =>
	searchResults && searchResults.has('products');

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
		queryParams.c || state.getIn(['city', 'currentCityCode']) || '',
	);
	const cityBasedSearchResults = getSearchResults(state, query, cityCode);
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
	isNoIndex,
	backClick,
	getTotalUnavailableResults,
	sendAnalyticsSearchEvents,
	hasAvailableSearchResults,
	filterSearchResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapStateToProps,
	mapDispatchToProps,
};
