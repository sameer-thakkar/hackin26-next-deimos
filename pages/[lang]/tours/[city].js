/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
import { strings } from 'Constants/strings';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCityDisplayName } from 'Utils/cityUtils';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	getWebPathString,
} from 'Utils/urlUtils';
import { isNoIndex } from 'Utils/collectionsUtils';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getHrefLangTags, getListPageScriptMeta } from 'Utils/metaTagUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';

/* Redux Store */
import { changePage } from 'Actions/page';
import { fetchProductList } from 'Thunks/productList';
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
	PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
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
	const { error, statusCode } = props;

	if (error) return <Error statusCode={statusCode} />;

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
}) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang, city } = query;
	injectReducers(store, reducers);
	const cityCode = getApiString(city);
	const citiesMap = getCitiesMap(store.getState());
	const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(cityCode);
	const pageSortingParams = getStringifiedQueryFromObject(
		addFilterAndSortingKeys(query),
	);
	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.TOURS)),
		store.dispatch(changeCity({ cityCode })),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: GLOBAL_CITY_CODE, lang }),
		),
		store.dispatch(
			fetchProductList({
				cityCode,
				params: pageSortingParams,
				limit: NEXT_NEW_PRODUCTS_PAGINATION,
				lang,
				req,
			}),
		),
	]);
	return {
		location,
		query,
		lang,
		pageSortingParams,
		cityCode,
		pageType: FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE,
		helmetFunctions: {
			title: getLocalizedMetaTags(lang, 'ALL_EXPERIENCES_PAGE.TITLE')(
				cityDisplayName,
				new Date().getFullYear(),
			),
			metaDescription: getLocalizedMetaTags(
				lang,
				'ALL_EXPERIENCES_PAGE.DESCRIPTION',
			)(cityDisplayName),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			metaTags: getHrefLangTags(`/tours/${getWebPathString(city)}/`),
			isNoIndex: isNoIndex({ isCityDiscoverable }),
			currentUrl,
			scripts: await getListPageScriptMeta({
				store,
				params: query,
			}),
		},
	};
};

const reducers = {
	banners,
	productList,
	similarProductStore,
	productStore,
	reviewStore,
};

export const config = { amp: 'hybrid' };

export default withReducers(CategoryPage, reducers);
