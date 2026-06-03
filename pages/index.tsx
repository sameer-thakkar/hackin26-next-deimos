import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';

import withPageError, { type WithPageErrorProps } from 'HOC/withPageError';

import type { THomePageProps } from 'Containers/mobile/homePage';

import { BrandLoader } from 'Components/common/brandLoader';

import { isValidCookieValue } from 'Utils/cookieUtils';
import {
	getHomeHeroImagePreloadUrl,
	getHomeHeroMedia,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/homePage';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { isInvalidLocalizedHomeRoute } from 'Utils/localizedHomeRoute';
import {
	getCurrentLanguageCode,
	getUserLandingUrl,
	isBot as isBotfromStateUtils,
} from 'Utils/stateUtils';
import {
	getCurrentUrl,
	getLocationObjectFromRouter,
	getPublicHostFromHeaders,
	getWebPathString,
} from 'Utils/urlUtils';
import { getZState } from 'Utils/zustandUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { fetchProductListByTag } from 'Thunks/productList';
import { changePage } from 'Actions/page';

import {
	COLLECTIONS_LIMIT,
	DEVICE_TYPE,
	GLOBAL_CITY_CODE,
	GLOBAL_HEADOUT_PICKS_TAG,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';

const HomePageDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "desktop-home-page" */ 'Containers/desktop/homePage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const HomePageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-home-page" */ 'Containers/mobile/homePage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

type THomeIndexPageProps = WithPageErrorProps &
	THomePageProps & {
		deviceType?: string;
	} & Record<string, any>;

const HomePage = (props: THomeIndexPageProps) => {
	return props.deviceType === DEVICE_TYPE.DESKTOP ? (
		<HomePageDesktop {...props} />
	) : (
		<HomePageMobile {...props} />
	);
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query, req } = ctx;
		const { asPath, pathname, lang, zStore, deviceType } = context;
		const [path] = asPath?.split('?') || [];
		const currentUrl = getCurrentUrl(req);
		if (isInvalidLocalizedHomeRoute({ pathname, query })) {
			return { notFound: true };
		}

		await loadCommonData(context, store);

		const common = getCommonProps(context);
		const zustandState = getZState(zStore);
		const state = store.getState();
		const isBot = isBotfromStateUtils(state);
		const language = getCurrentLanguageCode(state);

		/* PrePush Server Functions */
		const userLandingUrl = getUserLandingUrl(state);
		if (userLandingUrl) {
			return {
				redirect: {
					destination: userLandingUrl,
					permanent: false,
				},
			};
		}

		const cityCode = zustandState?.currentCityCode;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		// Only redirect on initial page loads (direct navigation), not on
		// in-site navigations (logo click, internal links, SPA transitions).
		// `x-nextjs-data` covers SPA fetches; `Sec-Fetch-Site: same-origin` and
		// a same-host `Referer` cover hard navigations from logo clicks that
		// happen before React hydrates — without these the server still sees
		// the city cookie and redirects to /:lang/-city-<code>/.
		const reqHost = getPublicHostFromHeaders(req?.headers).toLowerCase();
		const referer = String(req?.headers?.referer ?? '').toLowerCase();
		let refererHost = '';
		try {
			refererHost = referer ? new URL(referer).host.toLowerCase() : '';
		} catch {
			refererHost = '';
		}
		const secFetchSite = String(
			req?.headers?.['sec-fetch-site'] ?? '',
		).toLowerCase();
		const isInSiteNavigation =
			Boolean(req?.headers?.['x-nextjs-data']) ||
			secFetchSite === 'same-origin' ||
			(refererHost && reqHost && refererHost === reqHost);
		if (isValidCookieValue(cityCode) && !isBot && !isInSiteNavigation) {
			return {
				redirect: {
					destination: `${
						lang ? `/${lang}` : ''
					}/-city-${getWebPathString(cityCode)}/${location.search}`,
					permanent: false,
				},
			};
		}
		// Only dispatch changeCity on server-side to avoid breaking
		// components from the previous page during client-side navigation.
		// The homepage container will handle this in its lifecycle methods.
		const pageDataPromise = Promise.all([
			store.dispatch(changePage()),
			store.dispatch(
				fetchCollections({
					cityCode: GLOBAL_CITY_CODE,
					lang,
					limit: COLLECTIONS_LIMIT.GLOBAL_HOMEPAGE,
				}),
			),
			store.dispatch(
				fetchCategoriesByCityCode({ cityCode: GLOBAL_CITY_CODE, lang }),
			),
			store.dispatch(
				fetchProductListByTag({
					cityCode: GLOBAL_CITY_CODE,
					params: `sort-type=${GLOBAL_HEADOUT_PICKS_TAG}`,
					lang,
					req,
					tag: GLOBAL_HEADOUT_PICKS_TAG,
					limit: COLLECTIONS_LIMIT.GLOBAL_HOMEPAGE,
				}),
			),
		]);
		const pagePromises: Array<Promise<unknown>> = [
			pageDataPromise,
			Promise.resolve(
				zustandState?.changeCity?.({
					cityCode: null,
					context: ctx,
					language,
				}),
			),
		];

		if (zustandState?.loadCitiesByParams) {
			pagePromises.push(
				zustandState.loadCitiesByParams({
					sortType: CITY_SORT_TYPE.TOP,
					language,
					limit: TOP_DESTINATIONS_COUNT,
					discoverable: true,
				}),
			);
		}

		/* PreRender Server Functions */
		await Promise.all(pagePromises);

		const isMobile = deviceType !== DEVICE_TYPE.DESKTOP;
		const heroImagePreloadUrl = getHomeHeroImagePreloadUrl({ isMobile });
		const heroVideoPreloadUrls = isMobile
			? []
			: [getHomeHeroMedia({ isMobile: false }).videoUrl];

		return {
			props: {
				...getAppCommonPageProps(common),
				helmetFunctions: {
					title: getTitle({ lang }),
					canonicalUrl: getLocalizedSelfCanonicalUrl(lang, path),
					metaDescription: getMetaDescription({ lang }),
					metaTags: getMetaTags(),
					currentUrl,
					// Preload hero poster in head; video preload is desktop-only so
					// mweb bandwidth stays focused on the LCP image.
					heroImagePreloadUrls: [heroImagePreloadUrl],
					heroVideoPreloadUrls,
				},
				params: query,
				location,
			},
		};
	},
);

export default withPageError(HomePage);
