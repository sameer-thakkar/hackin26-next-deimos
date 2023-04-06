import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import {
	fetchedOrderDetails,
	fetchedOrderList,
	fetchedOrderStatusConfirmation,
	fetchingOrderStatusConfirmation,
} from 'Actions/order';

export const fetchOrderDetails = (itineraryId: string) => (dispatch: any) =>
	fetch(`${getApiBaseUrl()}/api/v3/orders/${itineraryId}`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderDetails({ orderDetails: json, itineraryId }));
		})
		.catch(err => {
			error(err);
			notify.showNetworkError(err);
		});

export const fetchOrderList = () => (dispatch: any) =>
	fetch(`${getApiBaseUrl()}/api/v2/order/list/?offset=0&limit=200`)
		.then(response => response.json())
		.then(json => {
			dispatch(fetchedOrderList({ orderList: json }));
		})
		.catch(err => {
			error(err);
			notify.showNetworkError(err);
		});

export const fetchOrderStatusConfirmation =
	(itineraryId: any) => (dispatch: any) => {
		dispatch(fetchingOrderStatusConfirmation());
		return fetch(
			`${getApiBaseUrl()}/api/v2/order/status/get/${itineraryId}`,
		)
			.then(response => response.json())
			.then(json => {
				dispatch(fetchedOrderStatusConfirmation({ orderStatus: json }));
			})
			.catch(err => {
				error(err);
			});
	};
