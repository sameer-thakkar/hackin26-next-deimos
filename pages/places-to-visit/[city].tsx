import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import { getCityByCode as getZCityByCode } from 'Zustand/slices/cities/utils';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import withPageError from 'HOC/withPageError';

import { serverFunctions } from 'Containers/common/cityCollectionsPage';

import { BrandLoader } from 'Components/common/brandLoader';

import { getSanitizedCityName } from 'Utils/gen';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getPlacesToVisitSlug } from 'Utils/placesToVisit';
import PlatformUtils from 'Utils/platformUtils';
import { isNoIndex } from 'Utils/seoUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCollections } from 'Thunks/collections';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const CityCollectionsPageDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "desktop-city-collections-page" */ 'Containers/desktop/cityCollectionsPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const CityCollectionsPageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-city-collections-page" */ 'Containers/mobile/cityCollectionsPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CityCollectionsPage = (props: any) => {
	return PlatformUtils.isDesktop() ? (
		<CityCollectionsPageDesktop {...props} />
	) : (
		<CityCollectionsPageMobile {...props} />
	);
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const commonDataPromise = loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});
		const { query, req } = ctx;
		const { city } = query;
		// Use context.asPath (original URL captured from `x-original-path`)
		// rather than ctx.resolvedUrl (the rewritten internal path) so that
		// slug comparison works for requests routed via rewriteRedirects.js.
		const asPath = context.asPath;
		const pathname = context.pathname;
		const { getTitle, getMetaTags, getMetaDescription } = serverFunctions;
		const currentUrl = getCurrentUrl(req);
		const currentCityCode =
			typeof city === 'string' ? getSanitizedCityName(city) : '';
		const location = getLocationObjectFromRouter(query, pathname, asPath);

		await commonDataPromise;
		const common = getCommonProps(context);
		const lang = common.lang || DEFAULT_LANGUAGE;
		const currentLanguage = getCurrentLanguageCode(store.getState());
		const currentCity = common.zStore?.getState
			? getZCityByCode(common.zStore.getState(), currentCityCode)
			: undefined;
		const { noIndex: isCurrentCityNoIndex } = currentCity || {};

		// When isRWFallbackLang is set, the request came via an internal rewrite
		// from the canonical slug URL (e.g. /places-to-visit-pv-new-york/) to
		// this route. We are already at the correct URL, so skip the redirect.
		const isRWFallbackLang = query.isRWFallbackLang;

		const placesToVisitPath = asPath.split('?')[0].split('/')[
			lang !== 'en' ? 2 : 1
		];
		const localizedPlacesToVisitPath = `${getPlacesToVisitSlug(
			lang,
		)}-pv-${city}`;

		if (
			!isRWFallbackLang &&
			(lang !== currentLanguage ||
				placesToVisitPath !== localizedPlacesToVisitPath)
		) {
			const langPrefix =
				currentLanguage !== 'en' ? `/${currentLanguage}` : '';
			const localizedPath = `${langPrefix}/${localizedPlacesToVisitPath}${location.search}`;
			return {
				redirect: {
					destination: localizedPath,
					permanent: true,
				},
			};
		}

		await Promise.all([
			store.dispatch(changePage(PAGE_TYPE.PLACES_TO_VISIT)),
			Promise.resolve(
				common.zStore?.getState?.()?.changeCity?.({
					cityCode: currentCityCode,
					context: ctx,
					language: lang,
				}),
			),
			store.dispatch(
				fetchCollections({
					cityCode: currentCityCode,
					lang,
					limit: 100,
				}),
			),
		]);

		return {
			props: {
				...getAppCommonPageProps(common),
				cityCode: currentCityCode,
				query,
				helmetFunctions: {
					title: getTitle({ zStore: common.zStore, lang }),
					canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
					metaDescription: getMetaDescription({
						zStore: common.zStore,
						lang,
					}),
					metaTags: getMetaTags({ params: query }),
					isNoIndex: isNoIndex({
						isCityNoIndex: isCurrentCityNoIndex,
					}),
					currentUrl,
				},
			},
		};
	},
);

export default withPageError(CityCollectionsPage);
