/* Node Dependencies */
import React from 'react';
import cookie from 'nookies';
import Router from 'next/router';
import {fromJS} from 'immutable';

/* Components/Containers */
import ProfilePageMobile from 'Containers/mobile/profilePage';

/* Constants */
import {PROFILE_PAGE_TAB} from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {getCurrentUrl, getBaseUrl, getLocationObjectFromRouter} from 'Utils/urlUtils';

/* Redux Store/Thunks */
import {fetchUserDetails} from 'Thunks/user';
import {fetchOrderStatus} from 'Thunks/orderStatus';

const ProfilePageElements = (props) => {
    return (
        PlatformUtils.isDesktop() ? null : <ProfilePageMobile {...props} />
    )
};

ProfilePageElements.getInitialProps = async (ctx) => {
    const {store, query, req, pathname, asPath} = ctx;
    const {lang} = query;
    if(PlatformUtils.isDesktop()){
        Router.replace(
            `${lang ? '/[lang]': ''}/profile/[profileTypePage]`,
            `${lang ? `/${lang}`: ''}/profile/${PROFILE_PAGE_TAB.BOOKING}`,
        )
    }
    const cookies = req ? cookie.get(ctx) : cookie.get();
    const currentUrl = req ? getCurrentUrl(req) : window.location.href;
    const location = getLocationObjectFromRouter(query, pathname, asPath);
    await store.dispatch(fetchUserDetails({ req, cookies: fromJS(cookies) }));
    await store.dispatch(fetchOrderStatus());
    const getTitle = () => 'Headout: Profile Page';
    /* eslint-disable max-len */
    const getMetaDescription = () =>
        'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
    /* eslint-enable max-len */
    const getCanonicalUrl = () => `${getBaseUrl()}/profile`;
    const isNoIndex = () => true;
    return {
        location,
        params: query,
        helmetFunctions: {
            title: getTitle({store}),
            canonicalUrl: getCanonicalUrl({params: query}),
            metaDescription: getMetaDescription({store}),
            isNoIndex: isNoIndex(),
            currentUrl
        }
    }
};

export default ProfilePageElements;