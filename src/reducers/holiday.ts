import { ActionTypes } from 'Actions/actions';

export const holidayStore = (
	state = {
		holidayBannerCouponCode: '',
	},
	action: {
		type: string;
		payload?: {
			holidayBannerCouponCode: string;
		};
	},
) => {
	switch (action.type) {
		case ActionTypes.RECEIVE_HOLIDAY_COUPON_CODE: {
			const {
				payload: { holidayBannerCouponCode },
			} = action;
			return {
				...state,
				holidayBannerCouponCode,
			};
		}
		default:
			return state;
	}
};
