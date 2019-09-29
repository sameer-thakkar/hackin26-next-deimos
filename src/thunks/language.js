import { List } from 'immutable';
import fetch from '../utils/fetchWrapper';
import LogUtils from '../utils/logUtils';
import UrlUtils from '../utils/urlUtils';
// import { notify } from '../utils/notify';
import StateUtils from '../utils/stateUtils';
import { receiveLanguages, requestLanguages } from '../actions/language';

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
			// notify.showNetworkError(err);
		});
};
