import {
	EXIT_INTENT_EXPERIMENT_KEY,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';

import { copyTextToClipboard } from './clipboardUtils';
import { isServer } from './envUtils';
import { isExternalWhitelabel } from './hostUtils';
import { getImgixImageUrlFixed } from './imageUtils';
import { read, write } from './localStorageUtils';

const DISCOUNT_COUPON_URL =
	'https://cdn-imgix-open.headout.com/pop-up/Exit+Popup+-+8%25+discount+cap+12.png';

/* Can show exit intent popup if:
1. Client side,
2. User did not see time urgency,
3. Did not see the popup already.
4. User spent more than 30 sec on the window
5. Is not an external whitelabel */
export const canShowPopup = (context: any) => {
	if (isServer()) {
		return false;
	}
	if (read(TIMER_INFO_EXPERIMENT)) {
		return false;
	}
	const { host } = context.props;
	const timeElapsed = window.performance
		? window.performance.now() / 1000.0
		: 100;
	return (
		!read(EXIT_INTENT_EXPERIMENT_KEY) &&
		!isExternalWhitelabel({ host }) &&
		timeElapsed > 30
	);
};

export const getExitIntentPopupData = () => {
	const imageUrl = getImgixImageUrlFixed({
		url: DISCOUNT_COUPON_URL,
		width: 900,
		height: 600,
	});
	const couponCode = 'CHECKOUT';
	return {
		imageUrl,
		couponCode,
	};
};

export const getExitIntentPopupProps = (context: any) => {
	const { couponCode, imageUrl } = getExitIntentPopupData();
	const { isExitIntentPopupOpen } = context.state;

	return {
		onClose: () => {
			context.setState({ isExitIntentPopupOpen: false });
		},
		onBodyClick: () => {
			copyTextToClipboard(couponCode, 'Coupon code copied!');
			context.setState({ isExitIntentPopupOpen: false });
		},
		isOpen: isExitIntentPopupOpen,
		imageUrl,
	};
};

export const getOnMouseExitBehaviourConfig = (context: any) => {
	return {
		callback: () => {
			// const shouldShowPopup = ExitIntentExpUtils.canShowPopup(
			// 	context,
			// );
			const shouldShowPopup = false;
			if (shouldShowPopup) {
				if (context.setState)
					context.setState({ isExitIntentPopupOpen: true });
				else context.toggleExitIntentPopup(true);
				write(EXIT_INTENT_EXPERIMENT_KEY, true);
			}
		},
		timer: 5000,
		aggressive: true,
	};
};
