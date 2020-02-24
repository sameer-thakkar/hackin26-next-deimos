/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CitiesFeedPageDesktop from 'Containers/desktop/citiesFeedPageV2'
import CitiesFeedPageMobile from 'Containers/mobile/citiesFeedPage'

/* Constants */
import { BANNERS_PLATFORM, PAGE_TYPES, SORT_TYPE} from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import {
    getCanonicalUrl,
    getMetaDescription,
    getTitle,
    getMetaTags,
} from 'Utils/citiesFeedPage';
import { getWhitelistedCategoryUrl } from 'Utils/hostUtils';
import {renderError} from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {fetchProductList} from 'Thunks/productList';
import {fetchBanners} from 'Thunks/banner';
import {changePage} from 'Actions/page';
import {changeCity} from 'Actions/city';
import {fetchCityFeed} from 'Thunks/feed';
import {
    fetchSuperCategoriesAll,
} from 'Thunks/category';

const CityPage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <CitiesFeedPageDesktop {...props} /> : <CitiesFeedPageMobile {...props} />
    )
};

CityPage.getInitialProps = async ({store, query, req, res}) => {
    /* PrePush Server Functions */
    await store.dispatch(fetchCities()).then(() => {
        const host = StateUtils.getHost(store.getState());
        const redirectUrl = getWhitelistedCategoryUrl({ host });
        if (redirectUrl) {
            return redirectTo(res, redirectUrl);
        }
        const citiesMap = StateUtils.getCitiesMap(store.getState());
        const cityCode = UrlUtils.getApiString(query.city);
        if (!citiesMap.get(cityCode)){
            renderError(res, 404);
        }
    });

    /* PreRender Server Functions */
    const {city, lang} = query;
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    const currentCityCode = Gen.getSanitizedCityName(city);
    await store.dispatch(changePage(PAGE_TYPES.CITY_FEED));
    await store.dispatch(fetchCities());
    await store.dispatch(changeCity({cityCode: currentCityCode}));
    await store.dispatch(
        fetchCityFeed({
            cityCode: currentCityCode,
            depth: 1,
            lang,
        }),
    );
    if( PlatformUtils.isDesktop()) {
        await store.dispatch(fetchSuperCategoriesAll({ lang }));
        await store.dispatch(
            fetchProductList({
                cityCode: currentCityCode,
                params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchBanners({
                cityCode: currentCityCode,
                params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
            }),
        );
    }else{
        await store.dispatch(
            fetchProductList({
                cityCode: currentCityCode,
                params: `sort-type=${SORT_TYPE.TRENDING}`,
                lang,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: currentCityCode,
                params: `sort-type=${SORT_TYPE.POPULARITY}`,
                lang,
            }),
        );
        await store.dispatch(
            fetchBanners({
                cityCode: currentCityCode,
                params: `platform=${BANNERS_PLATFORM.MOBILE}`,
            }),
        );
    }

    return {
        params: query,
        helmetFunctions: {
            title: getTitle({store}),
            canonicalUrl: getCanonicalUrl({params: query}),
            metaDescription: getMetaDescription({store}),
            metaTags: getMetaTags({params:query}),
            currentUrl
        }
    }
};

export default CityPage;