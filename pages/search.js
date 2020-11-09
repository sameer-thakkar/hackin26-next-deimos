/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import SearchListPageDesktop from 'Containers/desktop/searchListPage';
import SearchListPageMobile from 'Containers/mobile/searchListPage';
/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getApiString, getCurrentUrl } from 'Utils/urlUtils';
import { getCurrentCityCode } from 'Utils//stateUtils';
/* Redux Store/Thunks */
import { fetchSearchResults } from 'Thunks/search';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchSuperCategoriesAll,
} from 'Thunks/category';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';
import { searchResults } from 'Reducers/search';
import { categoryStore, subCategories } from 'Reducers/category';
import { productStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';

const SearchListPageElements = props => {
	return PlatformUtils.isDesktop() ? (
		<SearchListPageDesktop {...props} />
	) : (
		<SearchListPageMobile {...props} />
	);
};

SearchListPageElements.getInitialProps = async ({
	store,
	query,
	req,
	pathname,
	asPath,
}) => {
	const { q, c, lang = 'en' } = query;
	const location = {
		query,
		pathname,
		search: asPath.indexOf('?') !== -1 ? `?${asPath.split('?')[1]}` : '',
		asPath,
	};
	injectReducers(store, reducers);
	const cityCode =
		getApiString(c || '') || getCurrentCityCode(store.getState()) || '';
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	await store.dispatch(changeCity({ cityCode }));
	if (cityCode) {
		await store.dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 0,
				lang,
			}),
		);
	} else {
		await store.dispatch(fetchSuperCategoriesAll({ lang }));
	}
	await store.dispatch(fetchCities());
	await store.dispatch(fetchSearchResults({ query: q, cityCode, lang, req }));
	await store.dispatch(
		fetchSearchResults({
			query: q,
			cityCode,
			productOnly: false,
			lang,
			req,
		}),
	);
	await store.dispatch(changePage(PAGE_TYPE.SEARCH_LIST));
	const isNoIndex = () => true;
	return {
		location,
		params: query,
		helmetFunctions: {
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

const reducers = {
	searchResults,
	categoryStore,
	subCategories,
	productStore,
};

export default withReducers(SearchListPageElements, reducers);
