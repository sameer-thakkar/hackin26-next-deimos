import { browserHistory } from 'react-router';
import Analytics from './analytics';
import { PAGE_TYPES, SEARCH_EVENT } from 'Constants/constants';
import UrlUtils from './urlUtils';
import StateUtils from './stateUtils';
import { fetchSearchResults } from 'Thunks/search';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchSuperCategoriesAll,
} from 'Thunks/category';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';

const backClick = () => {
	browserHistory.goBack();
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

const getSearchResultCount = searchResults => {
	if (!searchResults) {
		return 0;
	}
	return Object.values(searchResults)
		.filter(list => !!list)
		.reduce((count, list) => count + list.length, 0);
};

const getTop10Products = searchResults => {
	if (!searchResults) {
		return [];
	}
	let top10ProductIds;
	const cityBasedExperiencesIds = searchResults.cityBasedExperiences;
	const worldWideExperiencesIds = searchResults.worldWideExperiences;
	top10ProductIds = cityBasedExperiencesIds.concat(worldWideExperiencesIds);
	if (top10ProductIds.length > 10) {
		top10ProductIds = top10ProductIds.splice(0, 10);
	}
	return top10ProductIds;
};

const sendAnalyticsSearchEvents = (
	query,
	cityBasedSearchResults,
	worldWideSearchResults,
) => {
	const searchResults = {
		cityBasedExperiences: getProductIds(cityBasedSearchResults),
		cityBasedCollections: getCategoryIds(cityBasedSearchResults),
		worldWideExperiences: getProductIds(worldWideSearchResults),
		worldWideCollections: getCategoryIds(worldWideSearchResults),
	};
	const searchResultCount = getSearchResultCount(searchResults);
	const top10Products = getTop10Products(searchResults);
	Analytics.trackEvent({
		eventName: SEARCH_EVENT.SEARCH_RESULTS_VIEWED,
		searchTerm: query,
		searchResults,
		searchResultCount,
		top10Products,
	});
};

const sendSearchPageViewEvent = () => {
	Analytics.sendPageView({ pageType: Analytics.PageTypes.SEARCH_SCREEN });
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
	const queryParams = ownProps.location.query;
	const query = queryParams.q || '';
	const cityCode = UrlUtils.getApiString(
		queryParams.c || state.getIn(['city', 'currentCityCode']) || '',
	);
	const cityBasedSearchResults = StateUtils.getSearchResults(
		state,
		query,
		cityCode,
	);
	const worldWideSearchResults = StateUtils.getSearchResults(state, query);
	const isFetchingCityBasedResults =
		StateUtils.getFetchingStatusFromSearchResults(
			state,
			query,
			true,
			cityCode,
		) ||
		StateUtils.getFetchingStatusFromSearchResults(
			state,
			query,
			false,
			cityCode,
		) ||
		false;
	const isFetchingWorldWideResults =
		StateUtils.getFetchingStatusFromSearchResults(state, query, true) ||
		StateUtils.getFetchingStatusFromSearchResults(state, query, false) ||
		false;
	return {
		query,
		cityCode,
		cityBasedSearchResults,
		citiesMap: state.getIn(['city', 'citiesMap']),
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
		if (cityCode) {
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 0,
					lang: ownProps.params.lang,
				}),
			);
		} else {
			dispatch(fetchSuperCategoriesAll({ lang: ownProps.params.lang }));
		}
		dispatch(changePage(PAGE_TYPES.SEARCH_LIST));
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
		if (cityCode) {
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 0,
					lang: ownProps.params.lang,
				}),
			);
		} else {
			dispatch(fetchSuperCategoriesAll({ lang: ownProps.params.lang }));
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

const fetchData = ({ store, location, params, cookies, req }) => {
	const query = location.query.q;
	const cityCode =
		UrlUtils.getApiString(location.query.c || '') ||
		StateUtils.getCurrentCityCode(store.getState()) ||
		'';
	const categoriesDispatch = cityCode
		? store.dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 0,
					lang: params.lang,
				}),
		  )
		: store.dispatch(fetchSuperCategoriesAll({ lang: params.lang }));
	return Promise.all([
		store.dispatch(changeCity({ cityCode, cookies })),
		categoriesDispatch,
		store.dispatch(fetchCities()),
		store.dispatch(
			fetchSearchResults({ query, cityCode, lang: params.lang, req }),
		),
		store.dispatch(
			fetchSearchResults({
				query,
				cityCode,
				productOnly: false,
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(changePage(PAGE_TYPES.SEARCH_LIST)),
	]);
};

export {
	isNoIndex,
	backClick,
	getTotalUnavailableResults,
	sendAnalyticsSearchEvents,
	sendSearchPageViewEvent,
	hasAvailableSearchResults,
	filterSearchResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapStateToProps,
	mapDispatchToProps,
	fetchData,
};
