/* Node Dependencies */
import React from 'react';
import cookie from 'nookies';
import PropTypes from 'prop-types';
import {fromJS} from 'immutable';

/* Components/Containers */
import ProfilePageDesktop from 'Containers/desktop/profilePage';
import ProfileBookingPage from 'Containers/mobile/bookingsPage';
import ProfileCreditsPage from 'Components/common/creditsSection';

/* Constants */
import {PAGE_TYPES, PROFILE_PAGE_TAB} from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {getCurrentUrl, getBaseUrl, getLocationObjectFromRouter} from 'Utils/urlUtils';

/* Redux Store/Thunks */
import {fetchUserDetails} from 'Thunks/user';
import {fetchOrderStatus} from 'Thunks/orderStatus';
import {changePage} from 'Actions/page';

const ProfileTypePageElements = (props) => {
    const {profileTypePage} = props.params;
    return (
        PlatformUtils.isDesktop() ? <ProfilePageDesktop {...props} /> : profileTypePage === PROFILE_PAGE_TAB.BOOKING ?
            <ProfileBookingPage {...props} /> : <ProfileCreditsPage {...props} />
    )
};

ProfileTypePageElements.propTypes = {
    params: PropTypes.object
};

ProfileTypePageElements.getInitialProps = async (ctx) => {
    const {store, query, req, pathname, asPath} = ctx;
    const {profileTypePage} = query;
    const cookies = req ? cookie.get(ctx) : cookie.get();
    const currentUrl = req ? getCurrentUrl(req) : window.location.href;
    const location = getLocationObjectFromRouter(query, pathname, asPath);
    const getTitle = () => 'Headout: Profile Page';
    /* eslint-disable max-len */
    const getMetaDescription = () =>
        'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
    /* eslint-enable max-len */
    const getCanonicalUrl = () => `${getBaseUrl()}/booking`;
    const isNoIndex = () => true;
    if (PlatformUtils.isDesktop()) {
        await store.dispatch(fetchUserDetails({req, cookies: fromJS(cookies)}));
        await store.dispatch(fetchOrderStatus());
    } else {
        if (profileTypePage === PROFILE_PAGE_TAB.BOOKING) {
            await store.dispatch(fetchOrderStatus());
            await store.dispatch(changePage(PAGE_TYPES.ORDER_STATUS_PAGE));
        }
    }

    return {
        location,
        params: query,
        helmetFunctions: {
            title: getTitle(),
            canonicalUrl: getCanonicalUrl(),
            metaDescription: getMetaDescription(),
            isNoIndex: isNoIndex(),
            currentUrl
        }
    }
};

export default ProfileTypePageElements;
