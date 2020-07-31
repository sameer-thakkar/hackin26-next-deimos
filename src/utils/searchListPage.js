import Router from 'next/router';
import { PAGE_TYPE, SEARCH_EVENT } from 'Constants/constants';
import StateUtils from './stateUtils';
import { fetchSearchResults } from 'Thunks/search';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchSuperCategoriesAll,
} from 'Thunks/category';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';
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
	const cityBasedExperiences = getProductIds(cityBasedSearchResults);
	const cityBasedCollections = getCategoryIds(cityBasedSearchResults);
	const worldWideExperiences = getProductIds(worldWideSearchResults);
	const worldWideCollections = getCategoryIds(worldWideSearchResults);
	const searchResults = {
		cityBasedExperiences,
		cityBasedCollections,
		worldWideExperiences,
		worldWideCollections,
	};
	const totalSearchResults = getTotalSearchResults(searchResults);
	const top10Products = getTop10Products(searchResults);
	trackEvent({
		eventName: SEARCH_EVENT.SEARCH_RESULTS_VIEWED,
		'Search Query': query,
		'Total Results': totalSearchResults,
		'Num City Experiences': cityBasedExperiences.length,
		'Num City Collections': cityBasedCollections.length,
		'Num Non City Experiences': worldWideExperiences.length,
		'Num Non City Collections': worldWideCollections.length,
		top10Products,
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
	const queryParams = ownProps.router.query;
	const query = queryParams.q || '';
	const cityCode = getApiString(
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
		citiesMap: StateUtils.getCitiesMap(state),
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
					lang: ownProps.router.query.lang,
				}),
			);
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					productOnly: false,
					lang: ownProps.router.query.lang,
				}),
			);
		}
		if (cityCode) {
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 0,
					lang: ownProps.router.query.lang,
				}),
			);
		} else {
			dispatch(
				fetchSuperCategoriesAll({ lang: ownProps.router.query.lang }),
			);
		}
		dispatch(changePage(PAGE_TYPE.SEARCH));
	},
	showMorePressed({ query, cityCode, nextPageUrl, isWorldWideSearch }) {
		if (query) {
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					nextPageUrl,
					lang: ownProps.router.query.lang,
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
					lang: ownProps.router.query.lang,
				}),
			);
			dispatch(
				fetchSearchResults({
					query,
					cityCode,
					productOnly: false,
					lang: ownProps.router.query.lang,
				}),
			);
		}
		if (cityCode) {
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 0,
					lang: ownProps.router.query.lang,
				}),
			);
		} else {
			dispatch(
				fetchSuperCategoriesAll({ lang: ownProps.router.query.lang }),
			);
		}
	},
	onAddWorldWideProduct({ query }) {
		if (query) {
			dispatch(
				fetchSearchResults({
					query,
					lang: ownProps.router.query.lang,
					isWorldWideSearch: true,
				}),
			);
			dispatch(
				fetchSearchResults({
					query,
					productOnly: false,
					lang: ownProps.router.query.lang,
					isWorldWideSearch: true,
				}),
			);
		}
	},
});

const fetchData = ({ store, location, params, cookies, req }) => {
	const query = location.query.q;
	const cityCode =
		getApiString(location.query.c || '') ||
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
		store.dispatch(changePage(PAGE_TYPE.SEARCH)),
	]);
};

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
	fetchData,
};
