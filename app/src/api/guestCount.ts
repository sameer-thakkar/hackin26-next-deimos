import { notify } from 'Components/common/notify';

import { getApiCDNBaseUrlV2 } from 'ServerUtils/url';
import { error } from 'Utils/logUtils';

export type TGuestCount = {
	totalServed: number;
};

export const fetchGuestCount = (): Promise<TGuestCount> => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/guest-count/`;
	return fetch(url)
		.then(response => response.json())
		.then(data => data)
		.catch(err => {
			error(err);
			notify.showNetworkError(err);
		});
};
