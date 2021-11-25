import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import cookie from 'nookies';
import SimpleTimerBanner from 'Components/common/simpleTimerBanner';
import moment from 'moment';
import useActivityObserver from 'Hooks/useActivityObserver';
import {
	ACTIVITY_TYPES,
	BOOKING_FLOW_STAGE,
	COOKIE,
} from 'Constants/constants';
import withCookies from 'HOC/withCookies';
import { getProduct, getSandboxID } from 'Utils/stateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { trackEvent } from 'Utils/analytics';
import { strings } from 'Constants/strings';
import { withRouter } from 'next/router';
import { getCurrentBookingStage } from 'Utils/bookingFlowUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { hasComboVariants } from 'Utils/productUtils';

const BookingFlowInactivityBanner = ({
	cookies,
	sandboxId,
	tourGroupId,
	pageType,
	isCombo,
}) => {
	const { lastAction, ...actionDetails } = useActivityObserver();
	const [showBanner, setShowBanner] = React.useState(false);
	const TIMEOUT = 10000;
	const duration = moment.duration(15, 'm');
	const timerKey = `time-urgency-${tourGroupId}`;
	const cookieKey = `${COOKIE.TIME_URGENCY_SHOWN}-${tourGroupId}`;
	const isShown = cookies.get(cookieKey);

	const variant = React.useMemo(() => {
		if (!sandboxId || isCombo) return VARIANTS.HIDE_INACTIVITY_BANNER;
		if (pageType !== BOOKING_FLOW_STAGE.CHECKOUT) return;

		return getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.TIME_URGENCY_EXPERIMENT,
			sandboxId,
		);
	}, [sandboxId, isCombo, pageType]);

	useEffect(() => {
		const timerStartedAt = window.localStorage.getItem(timerKey);
		if (
			!timerStartedAt &&
			(!variant || variant === VARIANTS.HIDE_INACTIVITY_BANNER)
		)
			return;
		const isTargetPage = ['select', 'checkout'].some(page =>
			pageType.includes(page),
		);
		if (timerStartedAt && isTargetPage) {
			setShowBanner(true);
			return;
		}

		// trigger for showing banner should only work on Checkout Page.
		if (pageType !== BOOKING_FLOW_STAGE.CHECKOUT) return;

		if (showBanner || isShown) return;
		let isAfterFocus = lastAction.type === ACTIVITY_TYPES.FOCUS;

		const intervalId = setInterval(() => {
			const currentTime = new Date().getTime();
			const mountTimestamp =
				actionDetails[ACTIVITY_TYPES.MOUNT].timestamp;
			const lastClick =
				actionDetails[ACTIVITY_TYPES.CLICK]?.timestamp ||
				mountTimestamp;
			const lastKeypress =
				actionDetails[ACTIVITY_TYPES.KEY_PRESS]?.timestamp ||
				mountTimestamp;
			const lastFocus =
				actionDetails[ACTIVITY_TYPES.FOCUS]?.timestamp ||
				mountTimestamp;

			// exit intent
			if (lastAction.type === ACTIVITY_TYPES.BLUR) {
				clearInterval(intervalId);
				return;
			}

			if (lastAction.type === ACTIVITY_TYPES.FOCUS && isAfterFocus) {
				isAfterFocus = false;
				return;
			}

			if (
				currentTime - Math.max(lastClick, lastKeypress, lastFocus) >
				TIMEOUT
			) {
				setShowBanner(true);
				clearInterval(intervalId);
			}
		}, 1000);

		return () => {
			clearInterval(intervalId);
		};
	}, [lastAction, variant]);

	React.useEffect(() => {
		if (showBanner) {
			trackEvent({
				eventName: 'Holding Tickets Banner Viewed',
				'Page Type': pageType,
			});
		}
	}, [showBanner, pageType]);

	if (isShown || variant === VARIANTS.HIDE_INACTIVITY_BANNER || !showBanner)
		return null;

	const onClose = ({ reason }) => {
		cookie.set(null, cookieKey, '1', {});
		window.localStorage.removeItem(timerKey);
		trackEvent({
			eventName: 'Holding Tickets Banner Closed',
			'Reason For Closing': reason,
			'Page Type': pageType,
		});
	};

	return (
		<SimpleTimerBanner
			description={strings.CHECKOUT_INACTIVITY_DESCRIPTION}
			duration={duration}
			onClose={onClose}
			timerKey={timerKey}
		/>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id } = query;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const product = getProduct(state, id);

	return {
		sandboxId: getSandboxID(state),
		tourGroupId: id,
		pageType: getCurrentBookingStage(location),
		isCombo: hasComboVariants(product),
	};
};

export default withCookies(
	withRouter(connect(mapStateToProps, null)(BookingFlowInactivityBanner)),
);
