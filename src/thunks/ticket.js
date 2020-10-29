import { decrementAPICount } from 'Actions/apiCount';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/common/notify';
import { receiveTickets, requestTickets } from 'Actions/ticket';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchTickets = ({ bookingId, secureId }) => dispatch => {
	const url = `${getApiBaseUrl()}/api/v2/order/secure/${secureId}/tickets`;
	dispatch(requestTickets({ bookingId }));
	return fetch(url)
		.then(response => response.json())
		.then(ticketJson => {
			dispatch(receiveTickets({ ticketJson, bookingId }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
