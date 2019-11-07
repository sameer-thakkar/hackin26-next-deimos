import React from 'react';
import { connect } from 'react-redux';
import {withRouter} from 'next/router';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

const shouldShowTimerBannerDesktop = (location) => {
    return (
        !UrlUtils.doesLocationIncludeString('svg-variant', location) &&
        !UrlUtils.doesLocationIncludeString('seatmap-variant', location)
    );
};

const shouldShowTimerBannerMobile = (location) =>
    !UrlUtils.doesLocationIncludeString(
        'seatmap-variant',
        location,
    ) || !UrlUtils.doesLocationIncludeString('help', location);

const CommonTimerBanner = ({router:location , city, callback, setShowTimerPopUp})  => {
    const desktopTimerBanner = shouldShowTimerBannerDesktop(location) ?
        <TimerBannerDesktop
            key='desktop-timer-banner'
            location={location}
            city={city} /> :
        null;
    const mobileTimerBanner = shouldShowTimerBannerMobile(location )?
        <TimerBannerMobile
            key='mobile-timer-banner'
            location={location}
            city={city}
            callback={callback}
            setShowTimerPopUp={setShowTimerPopUp} /> :
        null;
    return PlatformUtils.isDesktop() ? desktopTimerBanner : mobileTimerBanner;
};

const mapStateToProps = (state) => ({
    city: state.get('city'),
});


export default withRouter(connect(mapStateToProps, null)(CommonTimerBanner));
