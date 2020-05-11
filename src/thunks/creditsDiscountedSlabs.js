import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsDiscountedSlabs,
	receiveCreditsDiscountedSlabs,
} from 'Actions/creditsDiscountedSlabs';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import StateUtils from 'Utils/stateUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCreditsDiscountedSlabs = () => (dispatch, getState) => {
	// const url = `${getApiBaseUrl()}/api/v1/credits/meta`;
	const url = `https://www.test-headout.com/api/v1/credits/meta`;
	if (!StateUtils.shouldFetch(getState(), url, 120)) return Promise.resolve();
	dispatch(requestCreditsDiscountedSlabs());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveCreditsDiscountedSlabs(json));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
