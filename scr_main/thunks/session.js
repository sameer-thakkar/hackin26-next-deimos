import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';

export const pingSession = () => (_dispatch, _getState) => {
	const url = `${UrlUtils.getApiBaseUrl()}/api/v1/session/ping`;
	// NOTE: this will set/update h-sid on client side

	return fetch(url).catch(err => {
		notify.showNetworkError(err);
		LogUtils.error(err);
	});
};
