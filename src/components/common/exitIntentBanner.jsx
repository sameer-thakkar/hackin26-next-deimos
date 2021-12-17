import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

/* Utils, Reducers */
import { read, write } from 'Utils/sessionStoreUtil';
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
import { BANNER_TYPES, SESSION_KEYS } from 'Constants/constants';

const ExitIntentBanner = ({
	location,
	pageNode,
	setPaddingForMainContainer,
	shouldShowBanner,
	id,
}) => {
	const [hideMobileBanner, setHideMobileBanner] = React.useState(false);

	if (
		!(
			doesCurrentRouteIncludeString('checkout', location) ||
			doesCurrentRouteIncludeString('select', location) ||
			doesCurrentRouteIncludeString('book', location)
		)
	) {
		return null;
	}

	const isDesktop = PlatformUtils.isDesktop();
	const shouldShowExitIntentBanner =
		(Boolean(read(SESSION_KEYS.EXIT_INTENT_POPUP_SHOWN)) ||
			shouldShowBanner) &&
		!read(SESSION_KEYS.TIMER_BANNER_CLOSED);

	const timerBannerProps = {
		location,
		pageNode:
			pageNode || document.getElementsByClassName('content-main')[0],
		callback: () => setPaddingForMainContainer(),
		onTimerBannerClose: () => write(SESSION_KEYS.TIMER_BANNER_CLOSED, 1),
		onPrimaryCTAClicked: () => {
			trackEvent({
				eventName: 'Checkout Page Popup CTA Clicked',
				'Tour Group ID': Number(id),
			});
		},
		onBannerClose: () => {
			setHideMobileBanner(true);
			write(SESSION_KEYS.TIMER_BANNER_CLOSED, 1);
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
					!read(SESSION_KEYS.TIMER_BANNER_CLOSED) &&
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
