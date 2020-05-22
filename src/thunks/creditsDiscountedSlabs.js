import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsDiscountedSlabs,
	receiveCreditsDiscountedSlabs,
} from 'Actions/creditsDiscountedSlabs';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCreditsDiscountedSlabs = () => (dispatch, getState) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/credits/meta`;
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
