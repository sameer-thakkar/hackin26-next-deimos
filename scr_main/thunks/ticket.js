import { decrementAPICount } from 'Actions/apiCount';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Utils/notify';
import { receiveTickets } from 'Actions/ticket';

export const fetchTickets = ({ bookingId, secureId }) => dispatch => {
	const url = `${UrlUtils.getApiBaseUrl()}/api/v2/order/secure/${secureId}/tickets`;
	return fetch(url)
		.then(response => response.json())
		.then(ticketJson => {
			dispatch(receiveTickets({ ticketJson, bookingId }));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
