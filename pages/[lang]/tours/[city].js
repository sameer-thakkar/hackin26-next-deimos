/* Node Dependencies */
import React from 'react';
import { strings } from 'Constants/strings';
import { fromJS } from 'immutable';
/* Components/Containers */
import CategoryPageDesktop from 'Containers/desktop/tourListPage';
import CategoryPageMobile from 'Containers/mobile/tourListPage';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getCityCode,
	getCategory as getCategoryfromCategoryUtils,
	getCategoryUrl,
	isSuperCategory as isSuperCategoryfromCategoryUtils,
	getApiQuery,
	getParams,
} from 'Utils/categoryUtils';
import {
	getCitiesMap,
	getCategory as getCategoryfromStateUtils,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';
import {
	getCurrentUrl,
	getLocationObjectFromRouter,
	getQueryObject,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';
import { isNoIndex as isNoIndexSuperCategory } from 'Utils/superCategoryPage';
import {
	getAmpUrl,
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
	isNoIndex,
} from 'Utils/tourListPage';
import { redirectTo } from 'Utils/redirectUtils';
import { renderError } from 'Server/errors';
/* Redux Store */
import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchCategoriesByIdWithDepth,
	fetchCategoryAndProductsByCategoryId,
} from 'Thunks/category';
import { fetchProductList } from 'Thunks/productList';
import { fetchCategoryFeed } from 'Thunks/feed';
import { categoryStore, subCategories } from 'Reducers/category';
import { productList } from 'Reducers/productList';
import { productStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';
/* Constants */
import { PAGE_TYPE } from 'Constants/constants';

const CategoryPage = props => {
	return PlatformUtils.isDesktop() ? (
		<CategoryPageDesktop {...props} />
	) : (
		<CategoryPageMobile {...props} />
	);
};

CategoryPage.getInitialProps = async ({
	store,
	query,
	pathname,
	req,
	asPath,
	res,
	localizedStrings,
}) => {
	const categoryId = query.id || query.categoryId;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { href } = location;
	const params = query;

	injectReducers(store, reducers);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	/* PrePush Server Functions */
	if (categoryId) {
		await store.dispatch(
			fetchCategoriesByIdWithDepth({
				categoryId,
				depth: 1,
				lang: params.lang,
			}),
		);
	}
	const cityCode = getCityCode({ store, location, params });
	const currentBaseUrl = href;
	const currentQuery = fromJS(getQueryObject(location));
	if (categoryId) {
		const category = getCategoryfromCategoryUtils({
			store,
			location,
			params,
		});
		if (!category) {
			return renderError(res, 404);
		}
		const categoryTags = category.get('tags').toJS();
		const filteredTags = fromJS((currentQuery.get('tags') || '').split(','))
			.filter(item => categoryTags.indexOf(item) === -1)
			.toJS()
			.join(',');
		const correctQuery =
			filteredTags.length > 0
				? currentQuery.delete('categoryId').set('tags', filteredTags)
				: currentQuery.delete('categoryId').delete('tags');
		const correctQueryString = getStringifiedQueryFromObject(
			correctQuery.toJS(),
		);
		const correctBaseUrl = getCategoryUrl({
			category,
			paramLang: params.lang,
		});
		const correctUrl = `${getCategoryUrl({
			category,
			paramLang: params.lang,
		})}${correctQueryString.length > 0 ? '?' : ''}${correctQueryString}`;
		if (
			currentBaseUrl !== encodeURI(correctBaseUrl) ||
			correctQuery !== currentQuery
		) {
			redirectTo(res, correctUrl);
		}
	}
	await store.dispatch(fetchCities());
	await store.dispatch(
		fetchCategoriesByCityCodeWithDepth({
			cityCode,
			lang: params.lang,
		}),
	);
	const state = store.getState();
	const citiesMap = getCitiesMap(state);
	if (!citiesMap.get(cityCode)) return renderError(res, 404);

	/* PreRender Server Functions */
	const currentCityCode = getCityCode({
		store,
		location,
		params,
	});
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(currentCityCode);
	let indexingInfo = isNoIndex({
		store,
		params: query,
		location,
		isCityDiscoverable,
	});
	if (categoryId) {
		if (PlatformUtils.isDesktop()) {
			await store.dispatch(
				fetchCategoryFeed({ categoryId, depth: 1, lang: params.lang }),
			);
		} else {
			await store.dispatch(
				fetchCategoriesByIdWithDepth({
					categoryId,
					depth: 1,
					lang: params.lang,
				}),
			);
		}
	}
	const isSuperCategory = isSuperCategoryfromCategoryUtils({
		store,
		location,
		params,
	});
	if (isSuperCategory) {
		indexingInfo = isNoIndexSuperCategory({
			store,
			params: query,
			location,
			isCityDiscoverable,
		});
		if (PlatformUtils.isDesktop()) {
			await Promise.all([
				store.dispatch(changePage(PAGE_TYPE.TOUR_LIST)),
				// store.dispatch(changeCity({cityCode})),
				store.dispatch(fetchCities()),
			]).then(() =>
				store.dispatch(
					fetchProductList({
						cityCode,
						params: getApiQuery({
							store,
							location,
							params,
						}),
						lang: params.lang,
					}),
				),
			);
		} else {
			await Promise.all([
				// store.dispatch(changeCity({cityCode})),
				store.dispatch(fetchCities()),
				store.dispatch(
					fetchCategoryFeed({
						categoryId,
						depth: 1,
						lang: params.lang,
					}),
				),
			]).then(() =>
				store.dispatch(
					fetchProductList({
						cityCode,
						params: getParams(
							getCategoryfromStateUtils(
								store.getState(),
								categoryId,
							),
						),
						lang: params.lang,
						req,
					}),
				),
			);
		}
	} else {
		const queryParams = getApiQuery({
			store,
			location,
			params,
		});
		if (PlatformUtils.isDesktop()) {
			await store.dispatch(changePage(PAGE_TYPE.TOUR_LIST));
			// await store.dispatch(changeCity({cityCode: currentCityCode}));
			await store.dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode: currentCityCode,
					depth: 3,
					lang: params.lang,
				}),
			);
			await store.dispatch(
				fetchProductList({
					cityCode: currentCityCode,
					params: queryParams,
					limit: 24,
					lang: params.lang,
					req,
				}),
			);
		} else {
			if (categoryId) {
				await store.dispatch(
					fetchCategoryAndProductsByCategoryId({
						categoryId,
						queryParams,
						lang: params.lang,
					}),
				);
			} else {
				await store.dispatch(
					fetchProductList({
						cityCode,
						params: queryParams,
						lang: params.lang,
						req,
					}),
				);
			}
			await store.dispatch(fetchCities());
			await store.dispatch(changePage(PAGE_TYPE.TOUR_LIST));
			// await store.dispatch(changeCity({cityCode}));
		}
	}
	return {
		location,
		params,
		helmetFunctions: {
			title: getTitle({ store, params: query, location }),
			canonicalUrl: getCanonicalUrl({ store, params: query, location }),
			metaDescription: getMetaDescription({
				store,
				params: query,
				location,
			}),
			metaTags: getMetaTags({ store, params: query, location }),
			isNoIndex: indexingInfo,
			ampUrl: getAmpUrl({ store, params: query, location }),
			currentUrl,
		},
	};
};

const reducers = {
	categoryStore,
	subCategories,
	productStore,
	productList,
};

export default withReducers(CategoryPage, reducers);
