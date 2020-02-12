/* Node Dependencies */
import React from 'react';
import cookie from 'nookies';
import {fromJS} from 'immutable';

/* Components/Containers */
import ProfilePageDesktop from 'Containers/desktop/profilePage';
import ProfilePageMobile from 'Containers/mobile/profilePage';

/* Constants */


/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';
import Gen from 'Utils/gen';

/* Redux Store/Thunks */
import {fetchUserDetails} from 'Thunks/user';

const ProfilePageElements = (props) => {
    return (
        PlatformUtils.isDesktop() ? <ProfilePageDesktop {...props} /> : <ProfilePageMobile {...props} />
    )
};

ProfilePageElements.getInitialProps = async (ctx) => {
    const {store, query, req} = ctx;
    const cookies = req ? cookie.get(ctx) : cookie.get();
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    await store.dispatch(fetchUserDetails({ req, cookies: fromJS(cookies) }));
    const getTitle = () => 'Headout: Profile Page';
    /* eslint-disable max-len */
    const getMetaDescription = () =>
        'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
    /* eslint-enable max-len */
    const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/profile`;
    const isNoIndex = () => true;
    return {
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