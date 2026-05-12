import { isDevelopmentEnvironment, isOnDemandEnv } from 'Utils/envUtils';
import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CUSTOM_HEADER } from 'Constants/constants';

const getFinalDomain = (domain: string) => {
	if (isDevelopmentEnvironment()) {
		return process.env.NEXT_PUBLIC_BASE_URL || domain;
	}

	if (isOnDemandEnv()) {
		// Weirdly formatted to avoid ODE replacements.
		return `https://WWW.test-headout.com`.toLowerCase();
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
