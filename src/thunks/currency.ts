import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import { receiveCurrencies, requestCurrencies } from 'Actions/currency';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCurrencies = () => (dispatch: any, getState: any) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/currency/list`;
	if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

	dispatch(requestCurrencies());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveCurrencies({ currenciesList: json, url }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
