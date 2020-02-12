import React from 'react';
import CitiesPageDesktop from 'Containers/desktop/citiesPage'
import CitiesPageMobile from 'Containers/mobile/citiesPage'
import PlatformUtils from 'Utils/platformUtils';
import {fetchCities} from 'Thunks/city';
import UrlUtils from "../deimos/src/utils/urlUtils";

const CitiesPage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <CitiesPageDesktop /> : <CitiesPageMobile {...props} />
    )
};

CitiesPage.getInitialProps = async ({store, req}) => {
    if( !PlatformUtils.isDesktop()) {
        const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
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
    return {}
};

export default CitiesPage;