import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';

import { useProductCardContext } from 'Contexts/productCardContext';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { deseparatelyGetDomEl } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getSandboxID } from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
	isHomePageUrl,
} from 'Utils/urlUtils';

import { setProductCardExperimentVariant } from 'Actions/productCard';

import {
	HOME_PAGE_CONTENT_START_ID,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

const DesktopHeader = dynamic(() => import('Containers/desktop/header'));
const StickyHeaderFooter = dynamic(
	() => import('Containers/mobile/stickyHeaderFooter'),
);

const shouldShowStickyHeaderFooter = (location: any) =>
	getSourceFromUrl(location) !== 'ios_app' &&
	getSourceFromUrl(location) !== 'android_app' &&
	!doesCurrentRouteIncludeString('/profile/booking', location);

const shouldHideDesktopHeader = ({ currentPage, location }: any) =>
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

const experimentPages = [
	PAGE_TYPE.HOME,
	PAGE_TYPE.CITY,
	PAGE_TYPE.COLLECTION,
	PAGE_TYPE.CATEGORY,
	PAGE_TYPE.SUB_CATEGORY,
	PAGE_TYPE.TOURS,
];

const CommonHeader = (props: any) => {
	const {
		router: { query, pathname, asPath },
		currentPage,
		setFetchNearbyCities,
	} = props;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en' } = query;
	let isHomePage = isHomePageUrl(location.pathname);
	const [homePageTransparentBar, setHomePageTransparentBar] =
		useState(isHomePage);

	const { hsid } = useSelector(state => ({
		hsid: getSandboxID(state),
	}));

	const { state, dispatch } = useProductCardContext();
	const { productCardMediaExperiemntVariant } = state;

	useEffect(() => {
		const isExperimentPage = experimentPages.includes(currentPage);
		if (
			hsid !== HSID_DEFAULT_VALUE &&
			!productCardMediaExperiemntVariant &&
			isExperimentPage
		) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.PRODUCT_CAROUSEL,
				hsid,
			);
			dispatch?.(setProductCardExperimentVariant(variant));
		}
	}, [currentPage, dispatch, hsid, productCardMediaExperiemntVariant]);

	useEffect(() => {
		if (!isHomePage) return;

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setHomePageTransparentBar(true);
			} else {
				const eleY = entry.boundingClientRect.y;
				const windowHeight = window.innerHeight;
				setHomePageTransparentBar(eleY > windowHeight);
			}
		}, options);

		deseparatelyGetDomEl('#' + HOME_PAGE_CONTENT_START_ID, 5, 500)
			.then(domEl => {
				observer.observe(domEl as Element);
			})
			// eslint-disable-next-line no-console
			.catch(e => console.error(e));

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
			paramLang={lang}
			homePageTransparentBar={homePageTransparentBar}
		/>
	);
	const mobileHeader = (
		<StickyHeaderFooter
			key='mobile-header'
			show={shouldShowStickyHeaderFooter(location)}
			// @ts-expect-error TS(2322): Type '{ key: string; show: boolean; location: { qu... Remove this comment to see the full error message
			location={location}
			setFetchNearbyCities={setFetchNearbyCities}
			homePageTransparentBar={homePageTransparentBar}
		/>
	);
	return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

// @ts-expect-error TS(2345): Argument of type '(props: any) => false | Element'... Remove this comment to see the full error message
export default withRouter(CommonHeader);
