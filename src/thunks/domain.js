import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/common/notify';
import { setDomainConfig } from 'Actions/domainConfig';
import { CUSTOM_HEADER } from 'Constants/constants';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { isDev } from '../../config/util';

export const getDomainConfig = domain => (dispatch, getState) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/domain/`;
	const customHeaders = new Headers();
	customHeaders.append(
		CUSTOM_HEADER.ORIGIN,
		isDev() ? `https://www.localhost.com` : `https://www.headout.com`,
	);
	const requestOptions = {
		headers: customHeaders,
	};

	return fetch(url, requestOptions)
		.then(response => response.json())
		.then(json => {
			dispatch(setDomainConfig(json));
			return json;
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};
