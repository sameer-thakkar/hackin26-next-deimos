import { fetchedOrderDetails, fetchingOrderDetails } from 'Actions/orderStatus';
import fetch from 'Utils/fetchWrapper';
import UrlUtils from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';

export const fetchOrderDetails = id => dispatch => {
	dispatch(fetchingOrderDetails());
	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v1/order/${id}`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderDetails({ orderDetails: json }));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
