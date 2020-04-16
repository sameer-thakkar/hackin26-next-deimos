import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import { setDomainConfig } from 'Actions/domainConfig';
import { CUSTOM_HEADER } from 'Constants/constants';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const getDomainConfig = domain => (dispatch, getState) => {
	// Treating domain as secure to manage consistency with backend host.
	let filteredDomain = domain;
	if (domain.includes('next-deimos')) {
		filteredDomain = 'www.test-headout.com';
	}
	const hostDomain = `https://${filteredDomain}`;

	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/domain/`;

	const customHeaders = new Headers();
	customHeaders.append(CUSTOM_HEADER.ORIGIN, hostDomain);

	const requestOptions = {
		headers: customHeaders,
	};

	return fetch(url, requestOptions)
		.then(response => response.json())
		.then(json => {
			dispatch(setDomainConfig(json));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
