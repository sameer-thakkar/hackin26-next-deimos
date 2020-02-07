/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import NonCitiesFeedPage from 'Containers/desktop/nonCitiesFeedPage'
import CitiesPage from 'Containers/mobile/citiesPage'

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {fetchSuperCategoriesAll} from 'Thunks/category';
import {fetchProductList} from 'Thunks/productList';
import {fetchBanners} from 'Thunks/banner';

/* Constants */
import {BANNER_NON_CITY_KEY, BANNERS_PLATFORM, ACTIVE_LANGUAGE_CODES} from 'Constants/constants';

const HomePage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <NonCitiesFeedPage  {...props} /> : <CitiesPage {...props} />
    )
};

HomePage.getInitialProps = async ({store, query, req}) => {
    const {lang = 'en'}  = query;
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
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
        const getTitle = () => 'Headout: Discover Attractions, Activities & Events In Your City';
        const getCanonicalUrl = (query) => {
            const lang = (query && query.lang ) || 'en';
             const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
            return `${UrlUtils.getBaseUrl()}${langPrefix}`;
        };
        const getMetaTags = () => {
            const tags = ACTIVE_LANGUAGE_CODES.map(lang => {
                return ({
                    rel: "alternate",
                    hreflang: lang.toLowerCase(),
                    href: `${UrlUtils.getBaseUrl()}${lang.toLowerCase() !== 'en' ? `/${lang}` : ``}`
                })
            });
            tags.push({
                rel: 'alternate',
                hreflang: 'x-default',
                href: UrlUtils.getBaseUrl()
            });
            return tags;
        };
        const getMetaDescription = () =>
            'Explore and book the top attractions, sightseeing tours, events ' +
            'and things to do in your city. Get exclusive discounts and ' +
            'priority access with Headout.';

        return {
            helmetFunctions: {
                title: getTitle(),
                canonicalUrl: getCanonicalUrl(query),
                metaDescription: getMetaDescription(),
                metaTags: getMetaTags(),
                currentUrl
            }
        }

    }else{
        await store.dispatch(fetchCities());
        const getTitle = () => 'Experience the world with Headout';
        /* eslint-disable max-len */
        const getMetaDescription = () =>
            'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
        /* eslint-enable max-len */
        const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}`;
        return {
            helmetFunctions: {
                title: getTitle(),
                canonicalUrl: getCanonicalUrl(),
                metaDescription: getMetaDescription(),
                currentUrl
            }
        }
    }

};

export default HomePage;