import { decrementAPICount } from 'Actions/apiCount';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/common/notify';
import { receiveTickets } from 'Actions/ticket';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchTickets = ({ secureId }) => dispatch => {
	const url = `${getApiBaseUrl()}/api/v3/orders/secure/${secureId}/tickets`;
	return fetch(url)
		.then(response => response.json())
		.then(ticketJson => {
			dispatch(receiveTickets({ ticketJson }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
