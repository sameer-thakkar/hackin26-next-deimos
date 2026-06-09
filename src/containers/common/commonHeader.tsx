import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import classNames from 'classnames';
import {
	DESKTOP_OVERLAY_FADE_END,
	DESKTOP_SCROLL_DISTANCE_FACTOR,
} from 'src/lib/guarantee/constants';

import { useAppSelector } from 'Hooks/useAppSelector';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { deseparatelyGetDomEl } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
	isCityPageUrl,
	isExperiencePageUrl,
	isHomePageUrl,
} from 'Utils/urlUtils';

import {
	CITY_PAGE_CONTENT_START_ID,
	CREATORS_CAMPAIGN_PAGE_CONTENT_START_ID,
	CREATORS_CAMPAIGN_ROUTE,
	EXPERIENCE_PAGE_CONTENT_START_ID,
	GUARANTEE_PAGE_CONTENT_START_ID,
	HOME_PAGE_CONTENT_START_ID,
} from 'Constants/constants';

const DesktopHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DesktopHeader' */ 'Containers/desktop/header'
		),
);
const StickyHeaderFooter = dynamic(
	() =>
		import(
			/* webpackChunkName: 'StickyHeaderFooter' */ 'Containers/mobile/stickyHeaderFooter'
		),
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
	doesCurrentRouteIncludeString('/payment/', location);

const getOptions = (isDesktop: boolean) => ({
	rootMargin: isDesktop ? '-130px 0px 0px 0px' : '-30px 0px 0px 0px',
});

const CommonHeader = (props: any) => {
	const {
		router: { query, pathname, asPath },
		currentPage,
	} = props;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const storeLang = useAppSelector(getCurrentLanguageCode);
	const lang = useMemo(
		() => String(storeLang || 'en').toLowerCase(),
		[storeLang],
	);

	const isCityPage = isCityPageUrl(location.pathname);
	const isGuaranteePage = doesCurrentRouteIncludeString(
		'/guarantee',
		location,
	);
	const isCreatorsCampaignPage = doesCurrentRouteIncludeString(
		CREATORS_CAMPAIGN_ROUTE,
		location,
	);

	const isHomePage = isHomePageUrl(location.pathname);
	const isExperiencePage = isExperiencePageUrl(location.pathname);
	const [transparentBar, setTransparentBar] = useState(
		isHomePage ||
			isExperiencePage ||
			isCityPage ||
			isGuaranteePage ||
			isCreatorsCampaignPage,
	);
	const [isAtTop, setIsAtTop] = useState(true);
	const [hideHeader, setHideHeader] = useState(isGuaranteePage);

	const isDesktop = PlatformUtils.isDesktop();

	useEffect(() => {
		if (
			!isHomePage &&
			!isExperiencePage &&
			!isCityPage &&
			!isGuaranteePage &&
			!isCreatorsCampaignPage
		) {
			setTransparentBar(false);
			return;
		}

		setTransparentBar(true);
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setTransparentBar(true);
			} else {
				const eleY = entry.boundingClientRect.y;
				const windowHeight = window.innerHeight;
				setTransparentBar(
					(isHomePage && eleY === 0) || eleY > windowHeight,
				);
			}
		}, getOptions(isDesktop));

		const contentID = isHomePage
			? HOME_PAGE_CONTENT_START_ID
			: isExperiencePage
			? EXPERIENCE_PAGE_CONTENT_START_ID
			: isGuaranteePage
			? GUARANTEE_PAGE_CONTENT_START_ID
			: isCreatorsCampaignPage
			? CREATORS_CAMPAIGN_PAGE_CONTENT_START_ID
			: CITY_PAGE_CONTENT_START_ID;

		deseparatelyGetDomEl('#' + contentID, 6, 300)
			.then(domEl => {
				observer.observe(domEl as Element);
			})
			// eslint-disable-next-line no-console
			.catch(e => console.error(e));

		return () => {
			observer.disconnect();
		};
	}, [
		isHomePage,
		isExperiencePage,
		isCityPage,
		isGuaranteePage,
		isCreatorsCampaignPage,
	]);

	// Guarantee page: hide header until hero animation scrolls out of view
	useEffect(() => {
		if (!isGuaranteePage) {
			setHideHeader(false);
			return;
		}

		setHideHeader(true);

		let rafId: number | null = null;
		let ticking = false;

		const checkVisibility = () => {
			if (isDesktop) {
				// Desktop: header appears when overlay would be fully faded
				const scrollDistance =
					window.innerHeight * DESKTOP_SCROLL_DISTANCE_FACTOR;
				const progress = Math.min(window.scrollY / scrollDistance, 1);
				setHideHeader(progress < DESKTOP_OVERLAY_FADE_END);
			} else {
				// Mobile: header appears when 50% of video is out of viewport
				const videoContainer = document.querySelector(
					'[data-mobile-video-container]',
				);
				if (videoContainer) {
					const rect = videoContainer.getBoundingClientRect();
					const visibleRatio = Math.max(0, rect.bottom) / rect.height;
					setHideHeader(visibleRatio > 0.5);
				} else {
					setHideHeader(false);
				}
			}
			ticking = false;
		};

		const onScroll = () => {
			if (!ticking) {
				ticking = true;
				rafId = requestAnimationFrame(checkVisibility);
			}
		};

		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			if (rafId !== null) cancelAnimationFrame(rafId);
		};
	}, [isGuaranteePage, isDesktop]);

	useEffect(() => {
		let rafId: number | null = null;
		let lastScrollY = window.scrollY;
		let ticking = false;

		const checkIfAtTop = () => {
			const scrollY = window.scrollY;
			// Only update state if scroll position actually changed
			if (scrollY !== lastScrollY) {
				setIsAtTop(scrollY <= 0);
				lastScrollY = scrollY;
			}
			ticking = false;
		};

		const handleScroll = () => {
			if (!ticking) {
				ticking = true;
				// Use requestAnimationFrame for smooth throttling
				rafId = requestAnimationFrame(checkIfAtTop);
			}
		};

		// Check initial scroll position immediately
		checkIfAtTop();

		window.addEventListener('scroll', handleScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', handleScroll);
			if (rafId !== null) {
				cancelAnimationFrame(rafId);
			}
		};
	}, []);

	// Creators campaign page: transparent only when scrolled to top
	const creatorsCampaignTransparent = isCreatorsCampaignPage && isAtTop;
	// Guarantee page on mobile: always white (never transparent)
	const guaranteeMobileTransparent =
		isGuaranteePage && !isDesktop ? false : transparentBar;

	const effectiveTransparentBar = isCreatorsCampaignPage
		? creatorsCampaignTransparent
		: guaranteeMobileTransparent;

	if (isDesktop) {
		if (shouldHideDesktopHeader({ currentPage, location })) {
			return null;
		}

		return (
			<DesktopHeader
				key='desktop-header'
				location={location}
				paramLang={lang}
				transparentBar={effectiveTransparentBar}
				isAtTop={isAtTop}
				hideHeader={hideHeader}
			/>
		);
	}

	return (
		<StickyHeaderFooter
			key='mobile-header'
			show={shouldShowStickyHeaderFooter(location)}
			// @ts-expect-error TS(2322): Type '{ key: string; show: boolean; location: { qu... Remove this comment to see the full error message
			location={location}
			transparentBar={effectiveTransparentBar}
			headerClassName={classNames({
				'header--transparent': effectiveTransparentBar,
				'revamped-header-container': isCityPage,
			})}
			isAtTop={isAtTop}
			hideHeader={hideHeader}
		/>
	);
};

export default withRouter(CommonHeader);
