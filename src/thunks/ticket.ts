import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { receiveTickets } from 'Actions/ticket';

export const fetchTickets =
	({ secureId }: any) =>
	(dispatch: any) => {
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
