import { ActionTypes } from './actions';

export const setShouldRemoveUrgencyBanner = (val: boolean) => ({
	type: ActionTypes.REMOVE_URGENCY_BANNER,
	payload: { shouldRemoveUrgencyBanner: val },
});

export const setUrgencyBannerCouponApplied = (val: boolean) => ({
	type: ActionTypes.BILINK_COUPON_APPLIED,
	payload: { isUrgencyBannerCouponApplied: val },
});
