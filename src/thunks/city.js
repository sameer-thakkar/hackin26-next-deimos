import { decrementAPICount } from 'Actions/apiCount';
import { receiveCities, receiveCitiesV2, requestCities } from 'Actions/city';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import StateUtils from 'Utils/stateUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCities = () => (dispatch, getState) => {
	const url = `${getApiCDNBaseUrl({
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
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
