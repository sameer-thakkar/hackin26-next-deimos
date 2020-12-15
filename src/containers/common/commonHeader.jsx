import React from 'react';
import { withRouter } from 'next/router';
import DesktopHeader from './header';
import StickyHeaderFooter from '../mobile/stickyHeaderFooter';
import PlatformUtils from 'Utils/platformUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
} from 'Utils/urlUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';

const shouldShowStickyHeaderFooter = location =>
	getSourceFromUrl(location) !== 'ios_app' &&
	getSourceFromUrl(location) !== 'android_app';

const shouldHideDesktopHeader = ({ currentPage, location }) =>
	isBookingFlowPage({ currentPage, location }) ||
	doesCurrentRouteIncludeString('/help', location) ||
	doesCurrentRouteIncludeString('/book/', location) ||
	doesCurrentRouteIncludeString('post-covid', location) ||
	doesCurrentRouteIncludeString(
		'global-travel-reopening-tracker',
		location,
	) ||
	doesCurrentRouteIncludeString('supply-partner', location) ||
	doesCurrentRouteIncludeString('/bilink-generator', location);

const CommonHeader = props => {
	const {
		router: { query, pathname, asPath },
		currentPage,
		setFetchNearbyCities
	} = props;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const desktopHeader = !shouldHideDesktopHeader({
		currentPage,
		location,
	}) && <DesktopHeader key='desktop-header' location={location} setFetchNearbyCities={setFetchNearbyCities}/>;
	const mobileHeader = (
		<StickyHeaderFooter
			key='mobile-header'
			show={shouldShowStickyHeaderFooter(location)}
		/>
	);
	return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

export default withRouter(CommonHeader);
