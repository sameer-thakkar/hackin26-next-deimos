import React from 'react';
import NonCitiesFeedPage from 'Containers/desktop/nonCitiesFeedPage'
import CitiesPage from 'Containers/mobile/citiesPage'
import PlatformUtils from 'Utils/platformUtils';
import {fetchCities} from 'Thunks/city';
import {fetchSuperCategoriesAll} from 'Thunks/category';
import {fetchProductList} from 'Thunks/productList';
import {fetchBanners} from 'Thunks/banner';
import {BANNER_NON_CITY_KEY, BANNERS_PLATFORM} from 'Constants/constants';

const HomePage = () => {
    return (
        PlatformUtils.isDesktop() ? <NonCitiesFeedPage /> : <CitiesPage />
    )
};

HomePage.getInitialProps = async ({store, query, req}) => {
    const {lang = 'en'}  = query;
    if( PlatformUtils.isDesktop()) {
        await store.dispatch(fetchCities());
        await store.dispatch(fetchSuperCategoriesAll({lang}));
        await store.dispatch(
            fetchProductList({
                cityCode: 'DUBAI',
                params: 'sort-type=POPULARITY',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: 'PARIS',
                params: 'sort-type=POPULARITY',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: 'NEW_YORK',
                params: 'sort-type=POPULARITY',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: 'DUBAI',
                params: 'sort-type=TRENDING',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: 'PARIS',
                params: 'sort-type=TRENDING',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchProductList({
                cityCode: 'NEW_YORK',
                params: 'sort-type=TRENDING',
                lang,
                req,
            }),
        );
        await store.dispatch(
            fetchBanners({
                cityCode: BANNER_NON_CITY_KEY,
                params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
            }),
        );
    }else{
        await store.dispatch(fetchCities());
    }

    return {}
};

export default HomePage;