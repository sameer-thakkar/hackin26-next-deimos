import { isProductionEnvironment } from 'Utils/envUtils';
import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CUSTOM_HEADER, HEADOUT_DOMAIN } from 'Constants/constants';

export const getDomainConfigRequestOrigin = (domain: string) => {
	if (!isProductionEnvironment()) {
		return `https://${HEADOUT_DOMAIN}`;
	}

	return domain;
};

export const fetchDomainConfig = async ({ domain }: { domain: string }) => {
	const url = `${getApiCDNBaseUrlV2()}/api/domain/`;
	const requestOrigin = getDomainConfigRequestOrigin(domain);
	const customHeaders = new Headers();

	customHeaders.append(CUSTOM_HEADER.ORIGIN, requestOrigin);

	return fetch(url, {
		headers: customHeaders,
	}).then(response => response.json());
};
