import { decrementAPICount } from 'Actions/apiCount';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/core/common/notify';
import { receiveTickets } from 'Actions/ticket';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchTickets = ({ bookingId, secureId }) => dispatch => {
	const url = `${getApiBaseUrl()}/api/v2/order/secure/${secureId}/tickets`;
	return fetch(url)
		.then(response => response.json())
		.then(ticketJson => {
			dispatch(receiveTickets({ ticketJson, bookingId }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
