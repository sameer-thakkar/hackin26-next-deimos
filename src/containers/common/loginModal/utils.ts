import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { LOGIN_MODAL_FLOW_TYPE, LOGIN_OPTION } from 'Constants/constants';

export const getGoogleParams = (flowType?: string) => {
	switch (flowType) {
		case LOGIN_MODAL_FLOW_TYPE.CAMPAIGN:
			return {
				flowType: flowType,
				onClick: () => {
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.TOFU_COUPON_CODE
								.TOFU_SIGN_IN_SWIPESHEET_CTA_CLICKED,
						[ANALYTICS_PROPERTIES.CTA_TYPE]: LOGIN_OPTION.GOOGLE,
					});
				},
			};
		default:
			return {};
	}
};

export const getAppleParams = (flowType?: string) => {
	switch (flowType) {
		case LOGIN_MODAL_FLOW_TYPE.CAMPAIGN:
			return {
				flowType: flowType,
				onClick: () => {
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.TOFU_COUPON_CODE
								.TOFU_SIGN_IN_SWIPESHEET_CTA_CLICKED,
						[ANALYTICS_PROPERTIES.CTA_TYPE]: LOGIN_OPTION.APPLE,
					});
				},
			};
		default:
			return {};
	}
};
