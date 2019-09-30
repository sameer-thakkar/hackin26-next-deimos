import { List } from 'immutable';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';
import StateUtils from 'Utils/stateUtils';
import { receiveLanguages, requestLanguages } from 'Actions/language';

export const fetchLanguages = () => (dispatch, getState) => {
	const url = `${UrlUtils.getApiCDNBaseUrl({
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
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
