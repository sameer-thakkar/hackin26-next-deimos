/* Node Dependencies */
import React, { useEffect, useState } from 'react';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
} from 'Utils/urlUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { PAGE_TYPE } from 'Constants/constants';

/* Components/Containers */
const DesktopHeader = dynamic(() => import('Containers/desktop/header'));
const StickyHeaderFooter = dynamic(() =>
	import('Containers/mobile/stickyHeaderFooter'),
);

const shouldShowStickyHeaderFooter = location =>
	getSourceFromUrl(location) !== 'ios_app' &&
	getSourceFromUrl(location) !== 'android_app' &&
	!doesCurrentRouteIncludeString('/profile/booking', location);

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
	doesCurrentRouteIncludeString('/payment/payment-proof', location);

const options = {
	rootMargin: PlatformUtils.isDesktop()
		? '-130px 0px 0px 0px'
		: '-30px 0px 0px 0px',
};

const CommonHeader = props => {
	const {
		router: { query, pathname, asPath },
		currentPage,
		setFetchNearbyCities,
		handleSearchBarDropdown,
		searchBarDropdownStatus,
	} = props;
	const isHomePage = currentPage === PAGE_TYPE.HOME;
	const [homePageTransparentBar, setHomePageTransparentBar] =
		useState(isHomePage);
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en' } = query;

	useEffect(() => {
		if (!isHomePage) return;
		const homePageContentStart =
			document.querySelector('#home-page-content');
		if (!homePageContentStart) return;

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setHomePageTransparentBar(true);
			} else {
				const eleY = entry.boundingClientRect.y;
				const windowHeight = window.innerHeight;
				setHomePageTransparentBar(eleY > windowHeight);
			}
		}, options);
		observer.observe(homePageContentStart);

		return () => {
			observer.disconnect();
		};
	}, [isHomePage]);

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
			homePageTransparentBar={homePageTransparentBar}
		/>
	);
	const mobileHeader = (
		<StickyHeaderFooter
			key='mobile-header'
			show={shouldShowStickyHeaderFooter(location)}
			location={location}
			setFetchNearbyCities={setFetchNearbyCities}
			searchBarDropdownStatus={searchBarDropdownStatus}
			handleSearchBarDropdown={handleSearchBarDropdown}
			homePageTransparentBar={homePageTransparentBar}
		/>
	);
	return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

export default withRouter(CommonHeader);
