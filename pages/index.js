/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
/* Components/Containers */
const HomePageDesktop = dynamic(() => import('Containers/desktop/homePage'));
const HomePageMobile = dynamic(() => import('Containers/mobile/homePage'));
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentUrl,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/homePage';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import {
	isBot as isBotfromStateUtils,
	getHost,
	getUserLandingUrl,
	getCurrentCityCode,
} from 'Utils/stateUtils';
import { redirectTo } from 'Utils/redirectUtils';
/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import { fetchProductList } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { categoryStore, subCategories } from 'Reducers/category';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { strings } from 'Constants/strings';

/* Constants */
import {
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	SORT_TYPE,
} from 'Constants/constants';

const HomePage = props => {
	return PlatformUtils.isDesktop() ? (
		<HomePageDesktop {...props} />
	) : (
		<HomePageMobile {...props} />
	);
};

HomePage.getInitialProps = async ({
	store,
	query,
	req,
	res,
	pathname,
	asPath,
	localizedStrings,
}) => {
	const { lang } = query;
	const state = store.getState();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const isBot = isBotfromStateUtils(state);
	const host = getHost(state);
	const redirectUrl = getWhitelistedCategoryUrl({ host });
	injectReducers(store, reducers);

	/* PrePush Server Functions */
	if (redirectUrl) {
		redirectTo(res, redirectUrl);
	}
	const userLandingUrl = getUserLandingUrl(state);
	if (userLandingUrl) {
		redirectTo(res, userLandingUrl);
	}
	const cityCode = getCurrentCityCode(state);
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	if (cityCode && !isBot) {
		return redirectTo(
			res,
			`/${lang}/-city-${getWebPathString(cityCode)}${location.search}`,
		);
	}
	/* PreRender Server Functions */
	await store.dispatch(fetchCities());
	await store.dispatch(fetchSuperCategoriesAll({ lang }));
	await store.dispatch(
		fetchProductList({
			cityCode: 'DUBAI',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'PARIS',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'NEW_YORK',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'DUBAI',
			params: `sort-type=${SORT_TYPE.TRENDING}`,
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'PARIS',
			params: `sort-type=${SORT_TYPE.TRENDING}`,
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'NEW_YORK',
			params: `sort-type=${SORT_TYPE.TRENDING}`,
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchBanners({
			cityCode: BANNER_NON_CITY_KEY,
			params: `platform=${
				PlatformUtils.isDesktop()
					? BANNERS_PLATFORM.DESKTOP
					: BANNERS_PLATFORM.MOBILE
			}`,
		}),
	);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	return {
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getCanonicalUrl({ params: query }),
			metaDescription: getMetaDescription(),
			metaTags: getMetaTags(),
			currentUrl,
		},
		params: query,
		location,
	};
};

const reducers = {
	banners,
	productList,
	similarProductStore,
	subCategories,
	categoryStore,
	productStore,
};

export default withReducers(HomePage, reducers);
