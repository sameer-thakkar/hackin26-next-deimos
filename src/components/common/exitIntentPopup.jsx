import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

/* Utils, Hooks and Actions */
import { getSandboxID } from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { trackEvent } from 'Utils/analytics';
import { read, write } from 'Utils/sessionStoreUtil';
import useTrackTabCloseIntent from 'Hooks/useTrackTabCloseIntent';
import useIsUserIdle from 'Hooks/useIsUserIdle';
import useABTesting from 'Hooks/useABTesting';
import { setAutoAppliedCoupon } from 'Actions/booking';
import { setShowCopyDiscountBanner } from 'Reducers/growthExperiments';

/* Components */
import { notify } from 'Components/common/notify';
import TimerPopupDesktop from 'Components/desktop/timerPopup';
import TimerPopupMobile from 'Components/mobile/timerPopup';

/* Constants, Strings */
import {
	BANNER_DISPLAY_SIZE,
	BANNER_TYPES,
	NOTIFY_TOAST_TYPES,
	SESSION_KEYS,
	GROWTH_EXPERIMENT2_CONSTS,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

const {
	POPUP_TIMEOUT,
	NOTIFICATION_TIMEOUT,
	COUPON_CODE,
	POPUP_BG_URL,
	IGNORED_ACTIVITIES,
} = GROWTH_EXPERIMENT2_CONSTS;

const ExitIntentPopup = ({
	id,
	sandboxId,
	setAutoAppliedCoupon,
	setShowCopyDiscountBanner,
}) => {
	const [
		resolveABTestingVariant,
		setResolveABTestingVariant,
	] = React.useState(false);

	const variant = useABTesting(
		resolveABTestingVariant,
		EXPERIMENT_NAMES.EXIT_INTENT_POPUP_EXPERIMENT,
		sandboxId,
	);

	const [showPopup, setShowPopup] = React.useState(false);
	const isDesktop = PlatformUtils.isDesktop();
	const sessionKey = SESSION_KEYS.EXIT_INTENT_POPUP_SHOWN;
	const isShown = read(sessionKey);

	useEffect(() => {
		if (variant === VARIANTS.SHOW_EXIT_INTENT_POPUP) {
			setShowPopup(true);
		}
	}, [variant]);

	/**
	 * If Desktop, user shows exit intent => run experiment
	 * If Mobile, user idle for (timeout)s => run experiment
	 */
	if (isDesktop) {
		useTrackTabCloseIntent(() => setResolveABTestingVariant(true));
	} else {
		const isUserIdle = useIsUserIdle(POPUP_TIMEOUT, IGNORED_ACTIVITIES);

		/**
		 * Resolve the A/B variant only if user is idle and it doesn't already exist
		 */
		if (!showPopup && isUserIdle && !resolveABTestingVariant && !isShown)
			setResolveABTestingVariant(true);
	}

	const applyCoupon = () => {
		setAutoAppliedCoupon({ id, couponCode: COUPON_CODE });
		notify.show(
			strings.CPCD_PROMO_CODE_APPLIED,
			NOTIFY_TOAST_TYPES.SUCCESS,
			NOTIFICATION_TIMEOUT,
		);
		trackEvent({
			eventName: 'Checkout Page Popup CTA Clicked',
			'Tour Group ID': Number(id),
		});
	};

	const onPopUpClose = (fromCTA = false) => {
		write(sessionKey, 1);
		if (!fromCTA) {
			trackEvent({
				eventName: 'Checkout Page Popup Closed',
				'Tour Group ID': Number(id),
			});
		}

		setShowCopyDiscountBanner(true);
	};

	useEffect(() => {
		if (showPopup) {
			trackEvent({
				eventName: 'Checkout Page Popup Viewed',
				'Tour Group ID': Number(id),
			});
		}
	}, [showPopup, id]);

	if (isShown) return null;

	const bannerProps = {
		setShowTimerPopUp: () => {},
		onCTAClicked: applyCoupon,
		onPopUpClose: onPopUpClose,
		shouldNotUseAnalytics: true,

		bannerInfo: {
			t: strings.EXIT_INTENT_POPUP_TITLE,
			c: COUPON_CODE,
			desc: strings.EXIT_INTENT_POPUP_DESCRIPTION,
			displayType: BANNER_DISPLAY_SIZE.PARTIAL,
			tnc: strings.SUBJECT_TO_AVAILABILITY,
			type: BANNER_TYPES.APPLY_COUPON,
			isValid: true,
			openModal: true,
			actionPrimary: { text: strings.APPLY_COUPON },
			background: {
				url: POPUP_BG_URL,
			},
		},
	};

	return (
		showPopup &&
		(isDesktop ? (
			<TimerPopupDesktop {...bannerProps} />
		) : (
			<TimerPopupMobile {...bannerProps} />
		))
	);
};

ExitIntentPopup.propTypes = {
	id: PropTypes.number,
	sandboxId: PropTypes.string,
	setAutoAppliedCoupon: PropTypes.func,
};

const mapStateToProps = (state, ownProps) => {
	const { query } = ownProps.router;
	const { id } = query;
	const sandboxId = getSandboxID(state);

	return { id, sandboxId };
};

const mapDispatchToProps = {
	setAutoAppliedCoupon: setAutoAppliedCoupon,
	setShowCopyDiscountBanner,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(ExitIntentPopup),
);
