import type { RefObject } from 'react';
import classNames from 'classnames';
import type { TAppLocation } from 'src/types/app/types';

import { cx } from '@headout/pixie/css';

import { mainContentStyles } from 'Components/common/loaderOverlay/styles';

import { isServer as isServerfromEnvUtils } from 'Utils/envUtils';
import {
	checkTimerBannerStrip,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { doesCurrentRouteIncludeString, isHomePageUrl } from 'Utils/urlUtils';

import { CREATORS_CAMPAIGN_ROUTE } from 'Constants/constants';

import { APP_ROUTES } from './constants';

export function setPaddingForMainContainer(
	selfRef: RefObject<HTMLElement | null>,
) {
	if (isServerfromEnvUtils()) {
		return;
	}

	const elem = selfRef.current;
	const mobileHeaderHeight = getHeightForContainerInPixels(
		getNodeFromClassName('mobile-header'),
	);

	if (elem) {
		elem.style.paddingTop = `${
			mobileHeaderHeight +
			(checkTimerBannerStrip()
				? getHeightForContainerInPixels(
						getNodeFromClassName('timer-banner'),
				  )
				: 0)
		}px`;
	}
}

export function getPageChromeState(
	location: TAppLocation,
	showCookieBanner: boolean,
) {
	const isPrivacyPolicyPage = doesCurrentRouteIncludeString(
		APP_ROUTES.PRIVACY_POLICY,
		location,
	);
	const isRescheduleFlow = doesCurrentRouteIncludeString(
		APP_ROUTES.RESCHEDULE_FLOW,
		location,
	);
	const isHomePage = isHomePageUrl(location.pathname);
	const isSupplyPartnerPage = doesCurrentRouteIncludeString(
		APP_ROUTES.SUPPLY_PARTNER,
		location,
	);
	const isFeedbackPage = doesCurrentRouteIncludeString(
		APP_ROUTES.FEEDBACK,
		location,
	);
	const isDexPnPage = doesCurrentRouteIncludeString(
		APP_ROUTES.DEX_PN,
		location,
	);
	const isGuaranteePage = doesCurrentRouteIncludeString(
		APP_ROUTES.GUARANTEE,
		location,
	);
	const isCreatorsCampaignPage = doesCurrentRouteIncludeString(
		CREATORS_CAMPAIGN_ROUTE,
		location,
	);
	const isTTDPage =
		doesCurrentRouteIncludeString(APP_ROUTES.TTD, location) ||
		doesCurrentRouteIncludeString(APP_ROUTES.TTD_LANDING, location);
	const shouldShowCookieBanner = showCookieBanner && !isPrivacyPolicyPage;

	return {
		isHomePage,
		isRescheduleFlow,
		isGuaranteePage,
		hideCommonFooter: isDexPnPage,
		hideWhyHeadoutStrip:
			isGuaranteePage ||
			isCreatorsCampaignPage ||
			isDexPnPage ||
			isTTDPage,
		hideCommonHeader: isFeedbackPage || isDexPnPage,
		isZendeskChatEnabled: !isSupplyPartnerPage && !shouldShowCookieBanner,
	};
}

export function getMainContentClass({
	isDesktop,
	isHomePage,
	isRescheduleFlow,
	hasError,
	pageLoaded,
	showVerificationLoader,
}: {
	isDesktop: boolean;
	isHomePage: boolean;
	isRescheduleFlow: boolean;
	hasError: boolean;
	pageLoaded: boolean;
	showVerificationLoader: boolean;
}) {
	const headerClassDesktop = classNames({
		'content-main': !isRescheduleFlow,
	});
	const headerClassMobile = classNames({
		'content-main': !isHomePage && !isRescheduleFlow,
		'no-padding': true,
	});

	return cx(
		isDesktop ? headerClassDesktop : headerClassMobile,
		mainContentStyles({
			isVisible: Boolean(
				!hasError && pageLoaded && !showVerificationLoader,
			),
			hasError,
		}),
	);
}
