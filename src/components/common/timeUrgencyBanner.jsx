import React, { useEffect } from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

/* Utils, Hooks and Actions */
import {
	getLocationObjectFromRouter,
	doesCurrentRouteIncludeString,
} from 'Utils/urlUtils';
import PlatformUtils from 'Utils/platformUtils';
import { read, write } from 'Utils/localStorageUtils';
import {
	setAutoAppliedCoupon,
	setPromoCode,
	applyPromoCode,
} from 'Actions/booking';
import useIsUserIdle from 'Hooks/useIsUserIdle';
import {
	getBooking,
	getBreakup,
	getCurrentCurrency,
	getBreakupFetchingStatus,
} from 'Utils/stateUtils';
import { getBookingPriceBreakupList } from 'Utils/breakupUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';

/* Components */
import Conditional from 'Components/common/conditional';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';

/* Constants, Strings */
import { strings } from 'Constants/strings';
import {
	BANNER_TYPES,
	GROWTH_EXPERIMENT_8,
	ACTIVITY_TYPES,
	BANNER_CLOSE_REASON,
} from 'Constants/constants';
import colors from 'Static/typography/colors';

import { trackEvent } from 'Utils/analytics';

const TimeUrgencyBannerWrapper = styled.div`
	.timer-banner.with-gradient {
		background: ${colors.LIGHT_BLUE};
	}
	.description.timer-text,
	.timer-description-section .timer-section .time-counter span {
		color: ${colors.GREY_DS.G2} !important;
		width: 100%;
	}
`;

const TimeUrgencyBanner = ({
	location,
	id,
	setAutoAppliedCoupon,
	setPromoCode,
	applyPromoCode,
	triggerAfter = 10 * 1000,
	expiresIn = 15 * 60 * 1000,
	pageNode,
	setPaddingForMainContainer,
	currencyCode,
	cartValue,
	booking,
	breakupFetchingStatus,
}) => {
	const [showBanner, setShowBanner] = React.useState(false);
	const [hasTriggeredOnce, setHasTriggeredOnce] = React.useState(false);
	const [hasViewEventFired, setHasViewEventFired] = React.useState(false);

	const isDesktop = PlatformUtils.isDesktop();
	const { COUPON_EXPIRE_KEY, COUPON_CODE, HAS_COUPON_EXPIRED_KEY } =
		GROWTH_EXPERIMENT_8;

	let expire = Number(read(COUPON_EXPIRE_KEY));
	let hasInvalidated = read(HAS_COUPON_EXPIRED_KEY);

	const removeCoupon = id => {
		setPromoCode({ id, promoCode: '' });
		applyPromoCode({ id });
	};

	const isUserIdle = useIsUserIdle(triggerAfter, [
		ACTIVITY_TYPES.BLUR,
		ACTIVITY_TYPES.SCROLL,
	]);

	useEffect(() => {
		if (
			!showBanner &&
			!hasInvalidated &&
			!hasTriggeredOnce &&
			((isUserIdle &&
				doesCurrentRouteIncludeString('checkout', location)) ||
				expire)
		) {
			if (!expire) {
				expire = Date.now() + expiresIn;
				write(COUPON_EXPIRE_KEY, expire);
			}
			if (booking) {
				setAutoAppliedCoupon({ id, couponCode: COUPON_CODE });
			}
			setShowBanner(true);
			setHasTriggeredOnce(true);
		}
	}, [isUserIdle, id, location]);

	useEffect(() => {
		let pageType;
		let waitForBreakup;
		if (doesCurrentRouteIncludeString('checkout', location)) {
			pageType = 'Checkout';
			waitForBreakup = breakupFetchingStatus !== false;
		} else if (doesCurrentRouteIncludeString('select', location)) {
			pageType = 'Select';
			waitForBreakup = false;
		}
		if (showBanner && !waitForBreakup && !hasViewEventFired) {
			setHasViewEventFired(true);

			trackEvent({
				eventName: 'Timed Discount Banner Viewed',
				'Tour Group ID': id,
				'Cart value': cartValue,
				'Cart currency': currencyCode,
				'Page Type': pageType,
			});
		}
	}, [showBanner, breakupFetchingStatus]);

	if (
		!(
			(doesCurrentRouteIncludeString('checkout', location) ||
				doesCurrentRouteIncludeString('book', location) ||
				doesCurrentRouteIncludeString('select', location)) &&
			showBanner
		)
	) {
		return null;
	}

	const handleBannerClose = cause => {
		setShowBanner(false);
		if (booking && cause === BANNER_CLOSE_REASON.TIMER) {
			setAutoAppliedCoupon({ id, couponCode: '' });
			removeCoupon(id);
		}
		switch (cause) {
			case BANNER_CLOSE_REASON.CTA: {
				trackEvent({
					eventName: 'Timed Discount Banner CTA Clicked',
					'Tour Group ID': id,
					'Cart value': cartValue,
					'Cart currency': currencyCode,
				});
				break;
			}
			case BANNER_CLOSE_REASON.CLOSE_BUTTON: {
				write(HAS_COUPON_EXPIRED_KEY, 'user');
				trackEvent({
					eventName: 'Timed Discount Banner Closed',
					'Tour Group ID': id,
					'Cart value': cartValue,
					'Cart currency': currencyCode,
					'Reason For Closing': 'User',
				});
				break;
			}
			case BANNER_CLOSE_REASON.TIMER: {
				write(HAS_COUPON_EXPIRED_KEY, 'timer');
				trackEvent({
					eventName: 'Timed Discount Banner Closed',
					'Tour Group ID': id,
					'Cart value': cartValue,
					'Cart currency': currencyCode,
					'Reason For Closing': 'Timer',
				});
				break;
			}
		}
	};

	const handlePrimaryCtaClick = () => {
		copyTextToClipboard(COUPON_CODE, 'Coupon code copied!');
		trackEvent({
			eventName: 'Timed Discount Banner CTA Clicked',
			'Tour Group ID': id,
			'Cart value': cartValue,
			'Cart currency': currencyCode,
		});
	};

	const timerBannerProps = {
		location,
		stayOpenOnCTAClick: true,
		timerInline: true,
		lightBanner: true,
		onTimerBannerClose: handleBannerClose,
		onPrimaryCTAClicked: handlePrimaryCtaClick,
		pageNode:
			pageNode || document.getElementsByClassName('content-main')[0],
		callback: () => setPaddingForMainContainer(),
		bannerInfo: {
			t: isDesktop
				? strings.TIME_URGENCY_BANNER.BANNER_TEXT.DESKTOP
				: strings.TIME_URGENCY_BANNER.BANNER_TEXT.MOBILE,
			c: COUPON_CODE,
			d: expire,
			type: BANNER_TYPES.ACTION,
			isValid: true,
			isBannerSticky: false,
		},
	};

	return (
		<Conditional if={showBanner}>
			<TimeUrgencyBannerWrapper>
				<Conditional if={isDesktop}>
					<TimerBannerDesktop {...timerBannerProps} />
				</Conditional>
				<Conditional if={!isDesktop}>
					<TimerBannerMobile {...timerBannerProps} />
				</Conditional>
			</TimeUrgencyBannerWrapper>
		</Conditional>
	);
};

const mapStateToProps = (state, ownProps) => {
	const {
		router: { query, pathname, asPath },
	} = ownProps;
	const { id } = query;
	const breakup = getBreakup(state, id);
	const bookingPriceBreakup = getBookingPriceBreakupList(breakup)?.[0];
	return {
		id,
		location: getLocationObjectFromRouter(query, pathname, asPath),
		booking: getBooking(state, id),
		currencyCode: getCurrentCurrency(state),
		cartValue: bookingPriceBreakup?.finalPrice ?? null,
		breakupFetchingStatus: getBreakupFetchingStatus(state, id),
	};
};

const mapDispatchToProps = {
	setAutoAppliedCoupon,
	setPromoCode,
	applyPromoCode,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(TimeUrgencyBanner),
);
