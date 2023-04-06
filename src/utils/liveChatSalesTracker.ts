import { SALES_TRACKER_ID } from 'Constants/constants';

import { loadChat } from './chatUtils';

const liveChatSalesTracker = (id: any, amount: any, isMobile: any) => {
	/* eslint-disable */
	try {
		const customVariables = [
			{ name: '__order_id', value: String(id) },
			{ name: '__order_price', value: amount },
		];
		if (!(window as any).LC_API) {
			loadChat({
				isDelayed: false,
				isMobile,
				trackSales: true,
				customVariables,
			});
		} else {
			(window as any).LC_API.trigger_sales_tracker(
				SALES_TRACKER_ID,
				customVariables,
			);
		}
	} catch (error) {
		console.error('LiveChat sales tracker error:', error);
	}
	/* eslint-enable */
};
export default liveChatSalesTracker;
