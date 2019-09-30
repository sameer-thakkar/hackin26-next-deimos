import {
	fetchedOrderStatusConfirmation,
	fetchingOrderStatusConfirmation,
} from 'Actions/orderStatus';
import fetch from 'Utils/fetchWrapper';
import UrlUtils from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';

export const fetchOrderStatusConfirmation = id => dispatch => {
	dispatch(fetchingOrderStatusConfirmation());
	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v2/order/status/get/${id}`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderStatusConfirmation({ orderStatus: json }));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
