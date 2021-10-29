/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
import { strings } from 'Constants/strings';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getCategoriesInfoById,
	getCityCodeFromCityId,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	isAmpUrl,
} from 'Utils/urlUtils';
import {
	getCategoryCanonicalUrl,
	getLangAlternateTags,
	isNoIndex,
	removeCategoryDefaultParamsKeys,
	isOldQueryParameter,
	getQueryParamsFromPath,
} from 'Utils/collectionsUtils';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
import { getListPageScriptMeta } from 'Utils/metaTagUtils';

/* Redux Store */
import { fetchProductListByCategoryId } from 'Thunks/productList';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { reviewStore } from 'Reducers/review';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';

/* Constants */
import {
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import Error from 'pages/_error';
const CategoryPageDesktop = dynamic(
	() => import('Containers/desktop/categoryPage'),
	{
		loading: PageLoader,
	},
);
const CategoryPageMobile = dynamic(
	() => import('Containers/mobile/categoryPage'),
	{
		loading: PageLoader,
	},
);

const CategoryPage = props => {
	if (props.error) return <Error statusCode={props.statusCode} />;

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
	localizedStrings,
	res,
}) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang, id, cityId } = query;
	const isAmp = isAmpUrl(query);
	injectReducers(store, reducers);
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const cityCode =
		cityId && cityId !== 'undefined' && typeof cityId !== 'undefined'
			? getCityCodeFromCityId({
					state: store.getState(),
					cityId,
			  })
			: GLOBAL_CITY_CODE;
	if (!cityCode) {
		return renderError(res, 404);
	}
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(cityCode);
	const pageSortingParams = getStringifiedQueryFromObject({
		categoryId: id,
		...addFilterAndSortingKeys(query),
	});
	if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
		await store.dispatch(changeCity({ cityCode }));
	}
	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.CATEGORY)),

		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: GLOBAL_CITY_CODE, lang }),
		),
		store.dispatch(
			fetchProductListByCategoryId({
				cityCode,
				params: pageSortingParams,
				limit: NEXT_NEW_PRODUCTS_PAGINATION,
				lang,
				categoryId: id,
			}),
		),
	]);
	const categoryInfo = getCategoriesInfoById(store.getState(), id, cityCode);
	if (!categoryInfo) {
		return renderError(res, 404);
	}
	const { metaTitle, metaDescription, urlSlugs } = categoryInfo;
	const correctUrlSlug = urlSlugs.get(getApiString(lang) || 'EN');
	if (correctUrlSlug !== currentUrlPath) {
		return redirectTo(res, `${correctUrlSlug}`, 301);
	}
	const queryParamsString = getStringifiedQueryFromObject(
		removeCategoryDefaultParamsKeys(query),
	);
	const overrideNoIndexForOldQueryParams = isOldQueryParameter(
		getQueryParamsFromPath(asPath),
	);
	return {
		categoryId: id,
		location,
		query,
		lang,
		pageSortingParams,
		cityCode,
		isCategoryPage: true,
		isAmp,
		pageType: FILTER_VIEW_PAGE_TYPE.CATEGORY,
		helmetFunctions: {
			title: metaTitle,
			metaDescription,
			canonicalUrl: `${getCategoryCanonicalUrl({
				urlSlugs,
				lang,
			})}${queryParamsString ? `?${queryParamsString}` : ''}`,
			isNoIndex:
				cityCode && cityCode !== GLOBAL_CITY_CODE
					? isNoIndex({
							isCityDiscoverable,
							overrideNoIndexForOldQueryParams,
					  })
					: false,
			metaTags: getLangAlternateTags({
				urlSlugs,
				lang,
				isAmp,
				queryParamsString,
			}),
			currentUrl,
			scripts: await getListPageScriptMeta({
				store,
				params: query,
				listPageInfo: categoryInfo.toJS(),
			}),
		},
	};
};

CategoryPage.displayName = 'CategoryPage';

const reducers = {
	banners,
	productList,
	similarProductStore,
	productStore,
	reviewStore,
};

export const config = { amp: 'hybrid' };

export default withReducers(CategoryPage, reducers);
