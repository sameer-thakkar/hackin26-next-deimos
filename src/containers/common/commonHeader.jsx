import React from 'react';
import {withRouter} from 'next/router';
import DesktopHeader from 'Containers/common/header';
import MobileHeader from 'Containers/mobile/header';
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

const shouldShowHeader = (location) => {
    console.log(location);
    return !UrlUtils.doesLocationIncludeString('help', location);
};

const CommonHeader  = ({router:location})  => {
    const desktopHeader = shouldShowHeader(location) ? <DesktopHeader key='desktop-header'  /> : null;
    const mobileHeader = <MobileHeader key='mobile-header' />;
    return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

export default withRouter(CommonHeader);
