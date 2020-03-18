/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CitiesPageDesktop from 'Containers/desktop/citiesPage'
import CitiesPageMobile from 'Containers/mobile/citiesPage'

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {getCurrentUrl, getBaseUrl} from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { getWhitelistedCategoryUrl } from 'Utils/hostUtils';
import {redirectTo} from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';

const CitiesPage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <CitiesPageDesktop  {...props} /> : <CitiesPageMobile {...props} />
    )
};

CitiesPage.getInitialProps = async ({store, req, res, query}) => {
    const params = query;
    if( !PlatformUtils.isDesktop()) {
        /* PrePush Server Functions */
        const host = StateUtils.getHost(store.getState());
        const redirectUrl = getWhitelistedCategoryUrl({ host });
        if (redirectUrl) {
            redirectTo(res, redirectUrl);
        }

        /* PreRender Server Functions */
        const currentUrl = req ? getCurrentUrl(req) : window.location.href;
        await store.dispatch(fetchCities());
        const getTitle = () => 'Experience the world with Headout';
        /* eslint-disable max-len */
        const getMetaDescription = () =>
            'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
        /* eslint-enable max-len */
        const getCanonicalUrl = () => `${getBaseUrl()}`;
        return {
            params,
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