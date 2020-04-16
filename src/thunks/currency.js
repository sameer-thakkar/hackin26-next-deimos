import { List } from 'immutable';
import { decrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import StateUtils from 'Utils/stateUtils';
import { receiveCurrencies, requestCurrencies } from 'Actions/currency';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCurrencies = () => (dispatch, getState) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/currency/list`;
	if (!StateUtils.shouldFetch(getState(), url, 120)) return Promise.resolve();

	dispatch(requestCurrencies());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveCurrencies({ currenciesList: new List(json), url }),
			);
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
