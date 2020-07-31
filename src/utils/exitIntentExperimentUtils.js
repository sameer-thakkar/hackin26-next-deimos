import {
	EXIT_INTENT_EXPERIMENT_KEY,
	TIMER_INFO_EXPERIMENT,
} from 'Constants/constants';
import LocalStore from './localStoreUtils';
import LocalStoreUtils from './localStoreUtils';
import EnvUtils from './envUtils';
import ImageUtils from './imageUtils';
import ClipboardUtils from './clipboardUtils';
import { isExternalWhitelabel } from './hostUtils';

const DISCOUNT_COUPON_URL =
	'https://cdn-imgix-open.headout.com/pop-up/Exit+Popup+-+8%25+discount+cap+12.png';

class ExitIntentExpUtils {
	/* Can show exit intent popup if:
	1. Client side,
	2. User did not see time urgency,
	3. Did not see the popup already.
	4. User spent more than 30 sec on the window
	5. Is not an external whitelabel */
	static canShowPopup(context) {
		if (EnvUtils.isServer()) {
			return false;
		}
		if (LocalStore.read(TIMER_INFO_EXPERIMENT)) {
			return false;
		}
		const { host } = context.props;
		const timeElapsed = window.performance
			? window.performance.now() / 1000.0
			: 100;
		return (
			!LocalStore.read(EXIT_INTENT_EXPERIMENT_KEY) &&
			!isExternalWhitelabel({ host }) &&
			timeElapsed > 30
		);
	}

	static getExitIntentPopupProps(context) {
		const imageUrl = ImageUtils.getImgixImageUrlFixed(
			DISCOUNT_COUPON_URL,
			900,
			600,
		);
		const couponCode = 'CHECKOUT';
		return {
			onClose: () => {
				context.setState({ isExitIntentPopupOpen: false });
			},
			onBodyClick: () => {
				ClipboardUtils.copyTextToClipboard(
					couponCode,
					'Coupon code copied!',
				);
				context.setState({ isExitIntentPopupOpen: false });
			},
			isOpen: context.state.isExitIntentPopupOpen,
			imageUrl,
		};
	}

	static getOnMouseExitBehaviourConfig(context) {
		return {
			callback: () => {
				// const shouldShowPopup = ExitIntentExpUtils.canShowPopup(
				// 	context,
				// );
				const shouldShowPopup = false;
				if (shouldShowPopup) {
					context.setState({ isExitIntentPopupOpen: true });
					LocalStoreUtils.write(EXIT_INTENT_EXPERIMENT_KEY, true);
				}
			},
			timer: 5000,
			aggressive: true,
		};
	}
}

export default ExitIntentExpUtils;
