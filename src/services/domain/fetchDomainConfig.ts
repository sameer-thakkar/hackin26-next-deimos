import { isProductionEnvironment } from 'Utils/envUtils';
import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CUSTOM_HEADER, HEADOUT_HOST } from 'Constants/constants';

const getFinalDomain = (domain: string) => {
	if (!isProductionEnvironment()) {
		return `https://${HEADOUT_HOST}`;
	}

	return domain;
};

export const fetchDomainConfig = async ({ domain }: { domain: string }) => {
	const url = `${getApiCDNBaseUrlV2()}/api/domain/`;
	const finalDomain = getFinalDomain(domain);
	const customHeaders = new Headers();

	customHeaders.append(CUSTOM_HEADER.ORIGIN, finalDomain);

	return fetch(url, {
		headers: customHeaders,
	}).then(response => response.json());
};
