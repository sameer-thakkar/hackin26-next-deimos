/* Node Dependencies */
import React from 'react';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';

/* Components/Containers */
const DesktopHeader = dynamic(() => import('Containers/desktop/header'));
const StickyHeaderFooter = dynamic(() =>
	import('Containers/mobile/stickyHeaderFooter'),
);

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
} from 'Utils/urlUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';

const shouldShowStickyHeaderFooter = location =>
	getSourceFromUrl(location) !== 'ios_app' &&
	getSourceFromUrl(location) !== 'android_app' &&
	!doesCurrentRouteIncludeString('/profile/booking', location) &&
	!doesCurrentRouteIncludeString('/membership', location);

const shouldHideDesktopHeader = ({ currentPage, location }) =>
	(isBookingFlowPage({ currentPage, location }) &&
		!doesCurrentRouteIncludeString('/confirmation', location) &&
		!doesCurrentRouteIncludeString('/choose-alternative', location)) ||
	doesCurrentRouteIncludeString('/book/', location) ||
	doesCurrentRouteIncludeString('post-covid', location) ||
	doesCurrentRouteIncludeString(
		'global-travel-reopening-tracker',
		location,
	) ||
	doesCurrentRouteIncludeString('supply-partner', location) ||
	doesCurrentRouteIncludeString('/payment/payment-proof', location) ||
	doesCurrentRouteIncludeString('/membership', location);

const CommonHeader = props => {
	const {
		router: { query, pathname, asPath },
		currentPage,
		setFetchNearbyCities,
		handleSearchBarDropdown,
		searchBarDropdownStatus,
	} = props;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en' } = query;
	const desktopHeader = !shouldHideDesktopHeader({
		currentPage,
		location,
	}) && (
		<DesktopHeader
			key='desktop-header'
			location={location}
			setFetchNearbyCities={setFetchNearbyCities}
			searchBarDropdownStatus={searchBarDropdownStatus}
			handleSearchBarDropdown={handleSearchBarDropdown}
			paramLang={lang}
		/>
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
