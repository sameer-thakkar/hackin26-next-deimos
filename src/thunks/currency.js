import { List } from 'immutable';
import { decrementAPICount } from '../actions/apiCount';
import fetch from '../utils/fetchWrapper';
import LogUtils from '../utils/logUtils';
import UrlUtils from '../utils/urlUtils';
import { notify } from '../utils/notify';
import StateUtils from '../utils/stateUtils';
import { receiveCurrencies, requestCurrencies } from '../actions/currency';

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
