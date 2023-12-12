import { ActionTypes } from './actions';

export const setShouldRemoveUrgencyBanner = (val: boolean) => ({
	type: ActionTypes.REMOVE_URGENCY_BANNER,
	payload: { shouldRemoveUrgencyBanner: val },
});

export const setUrgencyBannerCouponApplied = (val: boolean) => ({
	type: ActionTypes.BILINK_COUPON_APPLIED,
	payload: { isUrgencyBannerCouponApplied: val },
});

export const requestTgidBilinkConfig = () => ({
	type: ActionTypes.REQUEST_TGID_BILINK_CONFIG,
});

export const receiveTgidBilinkConfig = ({ url, configJson }: any) => {
	return {
		type: ActionTypes.RECEIVE_TGID_BILINK_CONFIG,
		payload: { tgidBilinkData: configJson },
		url,
	};
};
