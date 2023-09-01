import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { fetchedOrderList } from 'Actions/order';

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
