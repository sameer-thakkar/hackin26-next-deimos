import { fetchDomainConfig } from 'Services/domain/fetchDomainConfig';
import { fetchGuestCountData } from 'Services/domain/fetchGuestCount';

import { notify } from 'Components/common/notify';

import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { setDomainConfig } from 'Actions/domainConfig';
import { receivedGuestCount, requestGuestCount } from 'Actions/guestCount';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const getDomainConfig =
	(domain: any) => (dispatch: any, _getState: any) => {
		const url = `${getApiCDNBaseUrlV2()}/api/domain/`;

		return fetchDomainConfig({ domain })
			.then(json => {
				dispatch(setDomainConfig(json));
				return json;
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};

export const fetchGuestCount = () => (dispatch: any, _getState: any) => {
	dispatch(requestGuestCount());

	return fetchGuestCountData()
		.then(data => {
			dispatch(receivedGuestCount(data));
		})
		.catch(err => {
			error(err);
			notify.showNetworkError(err);
		});
};
