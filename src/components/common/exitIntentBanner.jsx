import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import Cookies from 'js-cookie';

/* Utils, Reducers */
import PlatformUtils from 'Utils/platformUtils';
import { trackEvent } from 'Utils/analytics';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import { getIsCopyDiscountBannerShown } from 'Reducers/growthExperiments';

/* Components */
import Conditional from 'Components/common/conditional';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';

/* Constants */
import { strings } from 'Constants/strings';
import { BANNER_TYPES, COOKIE } from 'Constants/constants';

const ExitIntentBanner = ({
	location,
	pageNode,
	setPaddingForMainContainer,
	shouldShowBanner,
	id,
}) => {
	const [hideMobileBanner, setHideMobileBanner] = React.useState(false);

	const isDesktop = PlatformUtils.isDesktop();
	const shouldShowExitIntentBanner =
		(Boolean(Cookies.get(COOKIE.GROWTH_EXP.EXIT_INTENT_POPUP_SHOWN)) ||
			shouldShowBanner) &&
		!Cookies.get(COOKIE.GROWTH_EXP.DISCOUNT_COUPON_BANNER_CLOSED);

	useEffect(() => {
		if (shouldShowExitIntentBanner) {
			trackEvent({
				eventName: 'Checkout Page Popup Viewed',
				'Popup type': 'Docked Banner',
				'Tour Group ID': Number(id),
			});
		}
	}, [id, shouldShowExitIntentBanner]);

	if (
		!(
			doesCurrentRouteIncludeString('checkout', location) ||
			doesCurrentRouteIncludeString('select', location) ||
			doesCurrentRouteIncludeString('book', location)
		)
	) {
		return null;
	}

	const timerBannerProps = {
		location,
		pageNode:
			pageNode || document.getElementsByClassName('content-main')[0],

		callback: () => setPaddingForMainContainer(),
		// Desktop
		onTimerBannerClose: () => {
			Cookies.set(COOKIE.GROWTH_EXP.DISCOUNT_COUPON_BANNER_CLOSED, 1, {});
			trackEvent({
				eventName: 'Checkout Page Popup Closed',
				'Popup type': 'Docked Banner',
				'Tour Group ID': Number(id),
			});
		},

		onPrimaryCTAClicked: () => {
			trackEvent({
				eventName: 'Checkout Page Popup CTA Clicked',
				'Popup type': 'Docked Banner',
				'Tour Group ID': Number(id),
			});
		},
		// Mobile
		onBannerClose: () => {
			setHideMobileBanner(true);
			trackEvent({
				eventName: 'Checkout Page Popup Closed',
				'Popup type': 'Docked Banner',
				'Tour Group ID': Number(id),
			});
			Cookies.set(COOKIE.GROWTH_EXP.DISCOUNT_COUPON_BANNER_CLOSED, 1, {});
		},
		stayOpenOnCTAClick: true,
		lightBanner: true,
		bannerInfo: {
			t: strings.EXIT_INTENT_POPUP_TITLE,
			c: 'GIVEME5',
			desc: strings.EXIT_INTENT_POPUP_DESCRIPTION,
			tnc: strings.SUBJECT_TO_AVAILABILITY,
			type: BANNER_TYPES.COUPON,
			isValid: true,
			actionPrimary: { text: strings.CPPC_COPY_CODE },
			isBannerSticky: false,
		},
	};

	return (
		<>
			<Conditional if={shouldShowExitIntentBanner && isDesktop}>
				<TimerBannerDesktop {...timerBannerProps} />
			</Conditional>
			<Conditional
				if={
					!isDesktop &&
					!Cookies.get(
						COOKIE.GROWTH_EXP.DISCOUNT_COUPON_BANNER_CLOSED,
					) &&
					!hideMobileBanner
				}
			>
				<TimerBannerMobile
					{...(shouldShowExitIntentBanner
						? timerBannerProps
						: { ...timerBannerProps, pageNode: null })}
				/>
			</Conditional>
		</>
	);
};

const mapStateToProps = (state, ownProps) => {
	const {
		router: { query, pathname, asPath },
	} = ownProps;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { id } = query;

	return {
		location,
		shouldShowBanner: getIsCopyDiscountBannerShown(state),
		id,
	};
};

export default withRouter(connect(mapStateToProps)(ExitIntentBanner));
