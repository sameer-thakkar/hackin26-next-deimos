import { ThunkAction } from 'redux-thunk';
import { Action } from 'redux';

import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { receiveHolidayCoupon, requestHolidayCoupon } from 'Actions/holiday';

export const fetchHolidayBannerCoupon =
	(): ThunkAction<void, any, unknown, Action<string>> =>
	async (dispatch, getState): Promise<any> => {
		const source = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/getHoliday22coupon`;

		dispatch(requestHolidayCoupon());

		try {
			const response = await fetch(source);
			const json = await response.json();
			if (json.couponCode && json.couponCode !== 'No coupon available') {
				dispatch(receiveHolidayCoupon(json.couponCode));
			}
		} catch (err) {
			error(err);
			notify.showNetworkError(err);
		}
	};
