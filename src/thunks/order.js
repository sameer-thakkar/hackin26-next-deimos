import {
	fetchedOrderDetails,
	fetchedOrderStatus,
	fetchedOrderStatusConfirmation,
	fetchingOrderDetails,
	fetchingOrderStatus,
	fetchingOrderStatusConfirmation,
} from 'Actions/orderStatus';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Components/core/common/notify';
import { getPutRequest } from 'Utils/fetchUtils';

export const fetchOrderDetails = id => dispatch => {
	dispatch(fetchingOrderDetails());
	return fetch(`${getApiBaseUrl()}/api/v1/order/${id}`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderDetails({ orderDetails: json }));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const fetchOrderStatus = () => dispatch => {
	dispatch(fetchingOrderStatus());
	// Fetching all orders at a time, can be paginated in future
	return fetch(`${getApiBaseUrl()}/api/v2/order/list/?offset=0&limit=200`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderStatus({ orderStatus: json }));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const fetchOrderStatusConfirmation = id => dispatch => {
	dispatch(fetchingOrderStatusConfirmation());
	return fetch(`${getApiBaseUrl()}/api/v2/order/status/get/${id}`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderStatusConfirmation({ orderStatus: json }));
		})
		.catch(err => {
			LogUtils.error(err);
		});
};

export const requestRefund = ({ onSuccess, onFailure }) => () =>
	fetch(`${getApiBaseUrl()}/api/v2/order/refund-request`, getPutRequest())
		.then(response => response.json())
		.then(json => onSuccess(json))
		.catch(err => onFailure(err));
