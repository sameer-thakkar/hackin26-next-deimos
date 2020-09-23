/* Node Dependencies */
import React from 'react';
import { fromJS } from 'immutable';
import dynamic from 'next/dynamic';
/* Components/Containers */
const CategoryPageDesktop = dynamic(() =>
	import('Containers/desktop/tourListPage'),
);
const CategoryPageMobile = dynamic(() =>
	import('Containers/mobile/tourListPage'),
);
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
import { PrismicClient } from 'config/prismic-config';
import { groupSlices } from 'Utils/prismicUtils';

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
/* Constants */
import {
	PAGE_TYPE,
	PRISMIC_CUSTOM_TYPES,
	PRISMIC_LANG_MAP,
} from 'Constants/constants';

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
}) => {
	const categoryId = query.id || query.categoryId;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { href } = location;
	const params = query;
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
	let indexingInfo = isNoIndex({ store, params: query, location });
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
	const {
		slices,
		metaDescriptionOverride,
		metaTitleOverride,
		categoryHeadingOverride,
		categorySubtextOverride,
	} =
		(await PrismicClient(req)
			.getByUID(PRISMIC_CUSTOM_TYPES.HO_CATEGORY_CONTENT, categoryId, {
				lang:
					PRISMIC_LANG_MAP[params.lang || 'en'] ||
					PRISMIC_LANG_MAP.en,
			})
			.then(async prismicDoc => {
				if (!prismicDoc) return;
				const { data: categoryBody } = prismicDoc;
				if (categoryBody && categoryBody.content_framework.id) {
					const {
						meta_description_override: metaDescriptionOverride,
						meta_title_override: metaTitleOverride,
						category_heading_override: categoryHeadingOverride,
						category_subtext_override: categorySubtextOverride,
					} = categoryBody;
					const contentFramework = await PrismicClient(req).getByID(
						categoryBody.content_framework.id,
					);
					let slices;
					if (contentFramework) {
						const {
							data: { body: cfBody },
						} = contentFramework;
						slices = groupSlices(cfBody);
					}
					return {
						slices,
						metaDescriptionOverride,
						metaTitleOverride,
						categoryHeadingOverride,
						categorySubtextOverride,
					};
				}
			})) || {};
	const metaDescription = metaDescriptionOverride
		? metaDescriptionOverride
		: getMetaDescription({
				store,
				params: query,
				location,
		  });
	const title = metaTitleOverride
		? metaTitleOverride
		: getTitle({ store, params: query, location });
	return {
		location,
		params,
		helmetFunctions: {
			title,
			canonicalUrl: getCanonicalUrl({ store, params: query, location }),
			metaDescription,
			metaTags: getMetaTags({ store, params: query, location }),
			isNoIndex: indexingInfo,
			ampUrl: getAmpUrl({ store, params: query, location }),
			currentUrl,
		},
		prismicCategoryContent: {
			slices,
			categoryHeadingOverride,
			categorySubtextOverride,
		},
	};
};

export const config = { amp: 'hybrid' };

export default CategoryPage;
