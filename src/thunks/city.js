import { decrementAPICount } from '../actions/apiCount';
import { receiveCities, receiveCitiesV2, requestCities } from '../actions/city';
import fetch from '../utils/fetchWrapper';
import LogUtils from '../utils/logUtils';
import UrlUtils from '../utils/urlUtils';
import { notify } from '../utils/notify';
import StateUtils from '../utils/stateUtils';

export const fetchCities = () => (dispatch, getState) => {
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/city/list`;
	if (!StateUtils.shouldFetch(getState(), url, 120)) return Promise.resolve();
	dispatch(requestCities());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveCities(json, url));
			dispatch(receiveCitiesV2(json, url));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
