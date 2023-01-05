import { ActionTypes } from 'Actions/actions';

export const requestHolidayCoupon = () => ({
	type: ActionTypes.REQUEST_HOLIDAY_COUPON_CODE,
});

export const receiveHolidayCoupon = (holidayBannerCouponCode: string) => ({
	type: ActionTypes.RECEIVE_HOLIDAY_COUPON_CODE,
	payload: { holidayBannerCouponCode },
});
