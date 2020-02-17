/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CitiesFeedPageDesktop from 'Containers/desktop/citiesFeedPageV2'
import CitiesFeedPageMobile from 'Containers/mobile/citiesFeedPage'

/* Constants */
import { BANNERS_PLATFORM, PAGE_TYPES} from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';
import Gen from 'Utils/gen';
import {
    getCanonicalUrl,
    getMetaDescription,
    getTitle,
    prePush,
    getMetaTags,
} from 'Containers/common/citiesFeedPage';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {fetchProductList} from 'Thunks/productList';
import {fetchBanners} from 'Thunks/banner';
import {changePage} from 'Actions/page';
import {changeCity} from 'Actions/city';
import {fetchCityFeed} from 'Thunks/feed';

const CityPage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <CitiesFeedPageDesktop {...props} /> : <CitiesFeedPageMobile {...props} />
    )
};

CityPage.getInitialProps = async ({store, query, req}) => {
    const {city, lang = 'en'} = query;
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
        await store.dispatch(
            fetchProductList({
                cityCode: currentCityCode,
                params: 'sort-type=RECOMMENDED',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchBanners({
                cityCode: currentCityCode,
                params: `platform=${BANNERS_PLATFORM.MOBILE}`,
            }),
        );
    }else{
        await store.dispatch(
            fetchProductList({
                cityCode: currentCityCode,
                params: 'sort-type=TRENDING',
                lang,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: currentCityCode,
                params: 'sort-type=POPULARITY',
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