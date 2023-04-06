import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

export const pingSession = () => (_dispatch: any, _getState: any) => {
	const url = `${getApiBaseUrl()}/api/v1/session/ping`;
	// NOTE: this will set/update h-sid on client side

	return fetch(url).catch(err => {
		notify.showNetworkError(err);
		error(err);
	});
};
