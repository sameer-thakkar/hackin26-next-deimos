/* Node Dependencies */
import React from 'react';
import { fromJS } from 'immutable';
import dynamic from 'next/dynamic';
import { strings } from 'Constants/strings';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getApiQuery,
	getCategory as getCategoryfromCategoryUtils,
	getCityCode,
	getParams,
	isSuperCategory as isSuperCategoryfromCategoryUtils,
} from 'Utils/categoryUtils';
import {
	getCategory as getCategoryfromStateUtils,
	getCitiesMap,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getQueryObject,
	getStringifiedQueryFromObject,
	isAmpUrl,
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
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { categoryStore, subCategories } from 'Reducers/category';
import { reviewStore } from 'Reducers/review';
import { injectReducers, withReducers } from 'Store/injectReducers';
/* Constants */
import {
	PAGE_TYPE,
	PRISMIC_CUSTOM_TYPES,
	PRISMIC_LANG_MAP,
	RECENTLY_VIEWED_ENTITIES,
} from 'Constants/constants';
import { saveEntitiesToLocalStorage } from 'Utils/cityUtils';
/* Components/Containers */
const CategoryPageDesktop = dynamic(() =>
	import('Containers/desktop/tourListPage'),
);
const CategoryPageMobile = dynamic(() =>
	import('Containers/mobile/tourListPage'),
);

const CategoryPage = props => {
	const { category, categoryId, params } = props;
	const { lang = 'en' } = params;
	React.useEffect(() => {
		if (categoryId) {
			const { id, cityCode, displayName, urlSlugs } = category;
			const recentlyViewedCategoryObj = {
				id,
				pageAsPath: urlSlugs[lang ? lang.toUpperCase() : 'EN'],
				displayName,
				cityCode,
				searchType: 'collections',
			};
			if (
				recentlyViewedCategoryObj &&
				!recentlyViewedCategoryObj.pageAsPath
			) {
				recentlyViewedCategoryObj.pageAsPath = urlSlugs.get(
					lang ? lang.toUpperCase() : 'EN',
				);
			}
			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: recentlyViewedCategoryObj,
			});
		}
	}, [categoryId]);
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
	const currentUrlPath = asPath.split('?')[0];
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	const { lang } = query;
	const params = query;

	const isAmp = isAmpUrl(query);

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
	const currentQuery = fromJS(getQueryObject(location));
	let category;
	if (categoryId) {
		category = getCategoryfromCategoryUtils({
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

		const apiLang = getApiString(lang);

		const correctLangUrl = category.getIn(['urlSlugs', apiLang]);
		const hasQueryString = correctQueryString.length > 0;
		if (currentUrlPath !== correctLangUrl) {
			redirectTo(
				res,
				`${correctLangUrl}${
					hasQueryString ? '?' + correctQueryString : ''
				}`,
				301,
			);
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
		category,
		currentCityCode,
		categoryId,
		helmetFunctions: {
			title,
			canonicalUrl: getCanonicalUrl({ store, params: query, location }),
			metaDescription,
			metaTags: getMetaTags({ store, params: query, location, isAmp }),
			isNoIndex: indexingInfo,
			ampUrl: getAmpUrl({ store, params: query, location }),
			currentUrl: currentUrlPath,
		},
		prismicCategoryContent: {
			slices,
			categoryHeadingOverride,
			categorySubtextOverride,
		},
	};
};

const reducers = {
	banners,
	productList,
	similarProductStore,
	subCategories,
	categoryStore,
	productStore,
	reviewStore,
};

export const config = { amp: 'hybrid' };

export default withReducers(CategoryPage, reducers);
