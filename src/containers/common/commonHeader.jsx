import React from 'react';
import { withRouter } from 'next/router';
import DesktopHeader from 'Containers/common/header';
import StickyHeaderFooter from 'Containers/mobile/stickyHeaderFooter';
import PlatformUtils from 'Utils/platformUtils';
import { getSourceFromUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

const shouldShowStickyHeaderFooter = location =>
	getSourceFromUrl(location) !== 'ios_app' &&
	getSourceFromUrl(location) !== 'android_app';

const CommonHeader = props => {
	const {
		router: { query, pathname, asPath },
	} = props;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const desktopHeader = (
		<DesktopHeader key='desktop-header' location={location} />
	);
	const mobileHeader = (
		<StickyHeaderFooter
			key='mobile-header'
			show={shouldShowStickyHeaderFooter(location)}
		/>
	);
	return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

export default withRouter(CommonHeader);
