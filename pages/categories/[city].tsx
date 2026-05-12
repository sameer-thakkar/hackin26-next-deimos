import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';

import { BrandLoader } from 'Components/common/brandLoader';

import { getSanitizedCityName } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { changePage } from 'Actions/page';

import { GLOBAL_CITY_CODE, PAGE_TYPE } from 'Constants/constants';

const CategoriesPageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-categories-page" */ 'Containers/mobile/categoriesPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CategoriesPage = (props: any) => {
	return PlatformUtils.isDesktop() ? null : (
		<CategoriesPageMobile {...props} />
	);
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query, req } = ctx;
		const { city } = query;
		const lang =
			typeof query.lang === 'string'
				? query.lang
				: Array.isArray(query.lang)
				? query.lang[0] || context.lang || 'en'
				: context.lang || 'en';
		const currentUrl = getCurrentUrl(req);
		const currentCityCode =
			typeof city === 'string' && city
				? getSanitizedCityName(city)
				: undefined;

		await loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});

		const pagePromises: Promise<any>[] = [
			currentCityCode
				? Promise.resolve(
						context.zStore?.getState?.()?.changeCity?.({
							cityCode: currentCityCode,
							context: ctx,
							language: lang,
						}),
				  )
				: Promise.resolve(),
			store.dispatch(changePage(PAGE_TYPE.CATEGORY_TAB)),
			store.dispatch(
				fetchCollections({
					cityCode: currentCityCode || GLOBAL_CITY_CODE,
					lang,
					limit: 10,
				}),
			),
			store.dispatch(
				fetchCategoriesByCityCode({
					cityCode: currentCityCode || GLOBAL_CITY_CODE,
					lang,
				}),
			),
		];

		if (currentCityCode) {
			pagePromises.push(
				store.dispatch(
					fetchCategoriesByCityCode({
						cityCode: GLOBAL_CITY_CODE,
						lang,
					}),
				),
			);
		}

		await Promise.all(pagePromises);

		const common = getCommonProps(context);

		return {
			props: {
				...getAppCommonPageProps(common),
				cityCode: currentCityCode ?? null,
				lang,
				helmetFunctions: {
					isNoIndex: true,
					currentUrl,
					removeCanonical: true,
				},
			},
		};
	},
);

export default CategoriesPage;
