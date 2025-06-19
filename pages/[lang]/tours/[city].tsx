import React from 'react';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';

import { BrandLoader } from 'Components/common/brandLoader';

import { getCityDisplayName } from 'Utils/cityUtils';
import { isNoIndex } from 'Utils/collectionsUtils';
import {
	getLocalizedMetaTags,
	getLocalizedSelfCanonicalUrl,
} from 'Utils/localizationUtils';
import { getHrefLangTags, getListPageScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCitiesMap, getHost } from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	getWebPathString,
} from 'Utils/urlUtils';

import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	FILTER_VIEW_PAGE_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const GlobalCategoryPageDesktop = dynamic(
	() => import('Containers/desktop/globalCategoryPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const GlobalCategoryPageMobile = dynamic(
	() => import('Containers/mobile/globalCategoryPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CategoryPage = (props: any) => {
	const { error, statusCode } = props;

	if (error) return <Error statusCode={statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<GlobalCategoryPageDesktop {...props} />
	) : (
		<GlobalCategoryPageMobile {...props} />
	);
};

CategoryPage.getInitialProps = async (ctx: any) => {
	const { store, query, pathname, req, asPath, localizedStrings } = ctx;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { href } = location;
	const { lang, city } = query;
	const cityCode = getApiString(city);
	const citiesMap = getCitiesMap(store.getState());
	const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
	const host = getHost(store.getState());

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const { noIndex: isCurrentCityNoIndex } = citiesMap?.[cityCode] || {};
	const pageSortingParams = getStringifiedQueryFromObject(
		addFilterAndSortingKeys(query),
	);
	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.TOURS)),
		store.dispatch(changeCity({ cityCode, context: ctx })),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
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
			title: getLocalizedMetaTags(
				lang,
				'ALL_EXPERIENCES_PAGE.TITLE',
				host,
			)(cityDisplayName),
			metaDescription: getLocalizedMetaTags(
				lang,
				'ALL_EXPERIENCES_PAGE.DESCRIPTION',
				host,
			)(cityDisplayName),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, href),
			metaTags: getHrefLangTags(`/tours/${getWebPathString(city)}/`),
			isNoIndex: isNoIndex({ isCityNoIndex: isCurrentCityNoIndex }),
			currentUrl,
			scripts: [
				getListPageScriptMeta({
					store,
					params: query,
					pageType: FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE,
					localizedStrings,
				}),
			],
			pageSortingParams,
		},
	};
};

export default CategoryPage;
