import { fetchedOrderStatus, fetchingOrderStatus } from 'Actions/orderStatus';
import fetch from 'Utils/fetchWrapper';
import UrlUtils from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';

export const fetchOrderStatus = () => dispatch => {
	dispatch(fetchingOrderStatus());
	// Fetching all orders at a time, can be paginated in future
	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/order/list/?offset=0&limit=200`,
	)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderStatus({ orderStatus: json }));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
