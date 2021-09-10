/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* eslint-disable react/display-name */
/* Components/Containers */
const HomePageDesktop = dynamic(() => import('Containers/desktop/homePage'), {
	loading: () => <PageLoader />,
});
const HomePageMobile = dynamic(() => import('Containers/mobile/homePage'), {
	loading: () => <PageLoader />,
});
import PageLoader from 'Components/common/pageLoader';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentUrl,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import { getMetaTags, getTitle, getMetaDescription } from 'Utils/homePage';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import {
	getCurrentCityCode,
	getHost,
	getUserLandingUrl,
	isBot as isBotfromStateUtils,
} from 'Utils/stateUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { isServer } from 'Utils/envUtils';

/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';
import { fetchProductListByTag } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { fetchCollectionsInfoByCityCode } from 'Thunks/collections';
import { fetchCategoriesByCityCode } from 'Thunks/categories';

/* Constants */
import {
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	GLOBAL_HEADOUT_PICKS_TAG,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { changeCity } from 'Actions/city';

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
		return redirectTo(res, redirectUrl);
	}
	const userLandingUrl = getUserLandingUrl(state);
	if (userLandingUrl) {
		return redirectTo(res, userLandingUrl);
	}
	const cityCode = getCurrentCityCode(state);
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	if (cityCode && cityCode !== 'null' && !isBot && isServer()) {
		return redirectTo(
			res,
			`/${lang}/-city-${getWebPathString(cityCode)}${location.search}`,
		);
	} else {
		await store.dispatch(changeCity({ cityCode: null }));
	}
	/* PreRender Server Functions */
	await store.dispatch(fetchCities());
	await store.dispatch(
		fetchCollectionsInfoByCityCode({
			cityCode: GLOBAL_CITY_CODE,
			lang,
			limit: 20,
		}),
	);
	await store.dispatch(
		fetchCategoriesByCityCode({ cityCode: GLOBAL_CITY_CODE, lang }),
	);
	await store.dispatch(
		fetchProductListByTag({
			cityCode: GLOBAL_CITY_CODE,
			params: `sort-type=${GLOBAL_HEADOUT_PICKS_TAG}`,
			lang,
			req,
			tag: GLOBAL_HEADOUT_PICKS_TAG,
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
			title: getTitle({ lang }),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			metaDescription: getMetaDescription({ lang }),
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
	productStore,
};

export default withReducers(HomePage, reducers);
