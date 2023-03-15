import { ActionTypes } from 'Actions/actions';

const initialState = {
	shouldRemoveUrgencyBanner: false,
	isBiLinkCouponApplied: false,
};

export const biLinkStore = (
	state = initialState,
	action: {
		type: string;
		payload: {
			shouldRemoveUrgencyBanner?: boolean;
			isUrgencyBannerCouponApplied?: boolean;
		};
	},
) => {
	switch (action.type) {
		case ActionTypes.REMOVE_URGENCY_BANNER:
			return {
				...state,
				shouldRemoveUrgencyBanner:
					action.payload.shouldRemoveUrgencyBanner,
			};
		case ActionTypes.BILINK_COUPON_APPLIED:
			return {
				...state,
				isBiLinkCouponApplied:
					action.payload.isUrgencyBannerCouponApplied,
			};
		default:
			return state;
	}
};
