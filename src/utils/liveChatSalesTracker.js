import LogUtils from 'Utils/logUtils';
import { SALES_TRACKER_ID } from 'Constants/constants';
import { loadChat } from 'Utils/chatUtils';

export default (id, amount, isMobile) => {
	/* eslint-disable */
	try {
		const customVariables = [
			{ name: '__order_id', value: String(id) },
			{ name: '__order_price', value: amount },
		];
		if (!window.LC_API) {
			loadChat({
				isDelayed: false,
				isMobile,
				trackSales: true,
				customVariables,
			});
		} else {
			window.LC_API.trigger_sales_tracker(
				SALES_TRACKER_ID,
				customVariables,
			);
		}
	} catch (error) {
		LogUtils.error('LiveChat sales tracker error:', error);
	}
	/* eslint-enable */
};
