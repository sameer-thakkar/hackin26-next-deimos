/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import HomePageDesktop from 'Containers/desktop/homePage'
import HomePageMobile from 'Containers/mobile/homePage'

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {getCurrentUrl, getWebPathString, getLocationObjectFromRouter} from 'Utils/urlUtils';
import {
    getCanonicalUrl,
    getMetaDescription,
    getMetaTags,
    getTitle,
} from 'Utils/homePage';
import {getWhitelistedCategoryUrl} from 'Utils/hostUtils';
import StateUtils from 'Utils/stateUtils';
import {redirectTo} from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {fetchSuperCategoriesAll} from 'Thunks/category';
import {fetchProductList} from 'Thunks/productList';
import {fetchBanners} from 'Thunks/banner';

/* Constants */
import {BANNER_NON_CITY_KEY, BANNERS_PLATFORM, SORT_TYPE} from 'Constants/constants';

const HomePage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <HomePageDesktop  {...props} /> : <HomePageMobile {...props} />
    )
};

HomePage.getInitialProps = async ({store, query, req, res, pathname, asPath}) => {
    const {lang} = query;
    const state = store.getState();
    const currentUrl = req ? getCurrentUrl(req) : window.location.href;
    const isBot = StateUtils.isBot(state);
    const host = StateUtils.getHost(state);
    const redirectUrl = getWhitelistedCategoryUrl({host});
    /* PrePush Server Functions */
    if (redirectUrl) {
        redirectTo(res, redirectUrl);
    }
    const userLandingUrl = StateUtils.getUserLandingUrl(state);
    if (userLandingUrl) {
        redirectTo(res, userLandingUrl);
    }
    const cityCode = StateUtils.getCurrentCityCode(state);
    const location = getLocationObjectFromRouter(query, pathname, asPath);
    if (cityCode && !isBot) {
         return redirectTo(
            res,
            `/cities/${getWebPathString(cityCode)}${location.search}`
        );
    }
    /* PreRender Server Functions */
    await store.dispatch(fetchCities());
    await store.dispatch(fetchSuperCategoriesAll({lang}));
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
    return {
        helmetFunctions: {
            title: getTitle(),
            canonicalUrl: getCanonicalUrl({params: query}),
            metaDescription: getMetaDescription(),
            metaTags: getMetaTags(),
            currentUrl
        },
        params: query,
        location
    }
};

export default HomePage;
