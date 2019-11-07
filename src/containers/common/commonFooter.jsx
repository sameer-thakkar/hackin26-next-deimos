import React from 'react';
import {withRouter} from 'next/router';
import DesktopFooter from 'Containers/common/footer';
import MobileFooter from 'Containers/mobile/footer';
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

const shouldShowFooter = (location) => {
    return (
        !UrlUtils.doesLocationIncludeString('svg-variant', location) &&
        !UrlUtils.doesLocationIncludeString('seatmap-variant', location)
    );
};

const CommonFooter  = ({router: location})  => {
    const desktopFooter =  shouldShowFooter(location) ? <DesktopFooter key='desktop-footer' /> : null;
    const mobileFooter = <MobileFooter key='mobile-footer' />;
    return PlatformUtils.isDesktop() ? desktopFooter : mobileFooter;
};

export default withRouter(CommonFooter);
