import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import { getCityByCode as getZCityByCode } from 'Zustand/slices/cities/utils';

import withPageError from 'HOC/withPageError';

import { BrandLoader } from 'Components/common/brandLoader';

import {
	getLocalizedMetaTags,
	getLocalizedSelfCanonicalUrl,
} from 'Utils/localizationUtils';
import { getHrefLangTags, getListPageScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { isNoIndex } from 'Utils/seoUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getFirstQueryValue,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	getWebPathString,
} from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';

import {
	FILTER_VIEW_PAGE_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';

const GlobalCategoryPageDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "desktop-global-category-page" */ 'Containers/desktop/globalCategoryPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const GlobalCategoryPageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-global-category-page" */ 'Containers/mobile/globalCategoryPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CategoryPage = (props: any) => {
	return PlatformUtils.isDesktop() ? (
		<GlobalCategoryPageDesktop {...props} />
	) : (
		<GlobalCategoryPageMobile {...props} />
	);
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query, req } = ctx;
		const currentUrl = getCurrentUrl(req);
		const asPath = context.asPath;
		const pathname = context.pathname;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const { href } = location;
		const lang = context.lang;
		const city = getFirstQueryValue(query.city) || '';
		const cityCode = getApiString(city);
		const pageSortingParams = getStringifiedQueryFromObject(
			addFilterAndSortingKeys(query),
		);

		await loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});

		await Promise.all([
			store.dispatch(changePage(PAGE_TYPE.TOURS)),
			context.zStore?.getState?.()?.changeCity?.({
				cityCode,
				context: ctx,
				language: lang,
			}),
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

		const common = getCommonProps(context);

		const cityInfo = context.zStore?.getState
			? getZCityByCode(context.zStore.getState(), cityCode)
			: undefined;
		const cityDisplayName = cityInfo?.displayName;
		const { noIndex: isCurrentCityNoIndex } = cityInfo || {};

		return {
			props: {
				...getAppCommonPageProps(common),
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
					)(cityDisplayName),
					metaDescription: getLocalizedMetaTags(
						lang,
						'ALL_EXPERIENCES_PAGE.DESCRIPTION',
					)(cityDisplayName),
					canonicalUrl: getLocalizedSelfCanonicalUrl(lang, href),
					metaTags: getHrefLangTags(
						`/tours/${getWebPathString(city)}/`,
					),
					isNoIndex: isNoIndex({
						isCityNoIndex: isCurrentCityNoIndex,
					}),
					currentUrl,
					scripts: [
						getListPageScriptMeta({
							store,
							zState: context.zStore?.getState?.(),
							params: query,
							pageType: FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE,
							messages: common.messages,
						}),
					],
					pageSortingParams,
				},
			},
		};
	},
);

export default withPageError(CategoryPage);
