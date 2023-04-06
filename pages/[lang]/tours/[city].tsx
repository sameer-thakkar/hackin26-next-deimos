
import React from 'react';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';

import PageLoader from 'Components/common/pageLoader';

import { getCityDisplayName } from 'Utils/cityUtils';
import { isNoIndex } from 'Utils/collectionsUtils';
import {
	getLocalizedMetaTags,
	getLocalizedSelfCanonicalUrl,
} from 'Utils/localizationUtils';
import { getHrefLangTags, getListPageScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';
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
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const CategoryPageDesktop = dynamic(
	() => import('Containers/desktop/categoryPage'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const CategoryPageMobile = dynamic(
	() => import('Containers/mobile/categoryPage'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const CategoryPage = (props: any) => {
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
}: any) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { href } = location;
	const { lang, city } = query;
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
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, href),
			metaTags: getHrefLangTags(`/tours/${getWebPathString(city)}/`),
			// @ts-expect-error TS(2345): Argument of type '{ isCityDiscoverable: any; }' is... Remove this comment to see the full error message
			isNoIndex: isNoIndex({ isCityDiscoverable }),
			currentUrl,
			scripts: [
				getListPageScriptMeta({
					store,
					params: query,
					pageType: FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE,
				}),
			],
		},
	};
};

export default CategoryPage;
