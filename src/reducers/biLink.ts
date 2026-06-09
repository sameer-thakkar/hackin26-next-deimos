import type { TBilinkConfig } from 'Containers/common/biLinkPopup';

import { ActionTypes } from 'Actions/actions';

type TBiLinkState = {
	shouldRemoveUrgencyBanner: boolean;
	isBiLinkCouponApplied: boolean;
	byProductId: Record<string, unknown>;
};

const initialState: TBiLinkState = {
	shouldRemoveUrgencyBanner: false,
	isBiLinkCouponApplied: false,
	byProductId: {},
};

export const biLinkStore = (
	state: TBiLinkState = initialState,
	action: {
		type: string;
		payload: {
			shouldRemoveUrgencyBanner?: boolean;
			isUrgencyBannerCouponApplied?: boolean;
			tgidBilinkData?: TBilinkConfig;
		};
	},
): TBiLinkState => {
	switch (action.type) {
		case ActionTypes.REMOVE_URGENCY_BANNER:
			return {
				...state,
				shouldRemoveUrgencyBanner:
					action.payload.shouldRemoveUrgencyBanner ?? false,
			};
		case ActionTypes.BILINK_COUPON_APPLIED:
			return {
				...state,
				isBiLinkCouponApplied:
					action.payload.isUrgencyBannerCouponApplied ?? false,
			};
		case ActionTypes.REQUEST_TGID_BILINK_CONFIG:
			return {
				...state,
				byProductId: { ...state.byProductId, isFetching: true },
			};
		case ActionTypes.RECEIVE_TGID_BILINK_CONFIG:
			return {
				...state,
				byProductId: {
					...action.payload.tgidBilinkData,
					isFetching: false,
				},
			};
		default:
			return state;
	}
};
