/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
import { strings } from 'Constants/strings';

/* Utilities */
import { changePage } from 'Actions/page';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCityCodeFromCityId,
	getDiscoverableCityCodes,
	getSubCategoriesInfoById,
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
	getLangAlternateTags,
	getSubCategoryCanonicalUrl,
	isNoIndex,
	removeCategoryDefaultParamsKeys,
	isOldQueryParameter,
	getQueryParamsFromPath,
} from 'Utils/collectionsUtils';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
import { getListPageScriptMeta } from 'Utils/metaTagUtils';

/* Redux Store */
import { fetchProductListBySubCategoryId } from 'Thunks/productList';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { reviewStore } from 'Reducers/review';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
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

const SubCategoryPage = props => {
	const { error, statusCode } = props;

	if (error) return <Error statusCode={statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CategoryPageDesktop {...props} />
	) : (
		<CategoryPageMobile {...props} />
	);
};

SubCategoryPage.getInitialProps = async ({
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
		cityId && typeof cityId !== 'undefined' && cityId !== 'undefined'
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
		subCategoryId: id,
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
			fetchProductListBySubCategoryId({
				cityCode,
				params: pageSortingParams,
				limit: NEXT_NEW_PRODUCTS_PAGINATION,
				lang,
				subCategoryId: id,
			}),
		),
	]);
	const subCategoryInfo = getSubCategoriesInfoById(
		store.getState(),
		id,
		cityCode,
	);
	if (!subCategoryInfo) {
		return renderError(res, 404);
	}
	const {
		metaTitle,
		metaDescription,
		categoryId,
		urlSlugs,
	} = subCategoryInfo;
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
		categoryId,
		location,
		query,
		lang,
		pageSortingParams,
		cityCode,
		isAmp,
		isSubCategoryPage: true,
		pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
		subCategoryId: id,
		helmetFunctions: {
			title: metaTitle,
			metaDescription,
			canonicalUrl: `${getSubCategoryCanonicalUrl({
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
				listPageInfo: subCategoryInfo.toJS(),
			}),
		},
	};
};

SubCategoryPage.displayName = 'SubCategoryPage';

const reducers = {
	banners,
	productList,
	similarProductStore,
	productStore,
	reviewStore,
};

export const config = { amp: 'hybrid' };

export default withReducers(SubCategoryPage, reducers);
