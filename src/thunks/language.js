import { List } from 'immutable';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import StateUtils from 'Utils/stateUtils';
import { receiveLanguages, requestLanguages } from 'Actions/language';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchLanguages = () => (dispatch, getState) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/language/list`;
	if (!StateUtils.shouldFetch(getState(), url, 120)) return Promise.resolve();

	dispatch(requestLanguages());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveLanguages({ list: new List(json), url }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
