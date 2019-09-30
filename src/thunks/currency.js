import { List } from 'immutable';
import { decrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';
import StateUtils from 'Utils/stateUtils';
import { receiveCurrencies, requestCurrencies } from 'Actions/currency';

export const fetchCurrencies = () => (dispatch, getState) => {
	const url = `${UrlUtils.getApiCDNBaseUrl({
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
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
