/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import AppShowCaseDesktop from 'Containers/desktop/appShowcasePage'
import AppShowCaseMobile from 'Containers/mobile/appShowcasePage'

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';
import AppUtils from 'Utils/appUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {changePage} from 'Actions/page';

/* Constants */
import {PAGE_TYPES, SEO_META_DESC} from 'Constants/constants';

const AppShowCasePage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <AppShowCaseDesktop  {...props} /> : <AppShowCaseMobile {...props} />
    )
};

AppShowCasePage.getInitialProps = async ({store, req}) => {
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    const getTitle = () => 'Headout on the go - Your City On-Demand';
    const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/app`;
    const getMetaDescription = () =>
        `Explore the best things to do in your city with Headout on the go. ${SEO_META_DESC}`; // eslint-disable-line max-len
    const getMetaTags = () => AppUtils.getAppMetaTags();
    const isNoIndex = () => true;

    await store.dispatch(changePage(PAGE_TYPES.APP_SHOWCASE));

    if( PlatformUtils.isDesktop()) {
        await store.dispatch(fetchCities());
    }
    return {
        helmetFunctions: {
            title: getTitle(),
            canonicalUrl: getCanonicalUrl(),
            metaDescription: getMetaDescription(),
            // metaTags: getMetaTags(), // FIX ME BRO
            isNoIndex: isNoIndex(),
            currentUrl
        }
    }
};

export default AppShowCasePage;