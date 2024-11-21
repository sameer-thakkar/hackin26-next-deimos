import { notify } from 'Components/common/notify';

import {
	isDevelopmentEnvironment,
	isOnDemandEnv,
	isServer,
} from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import { CUSTOM_HEADER } from 'Constants/constants';

import fetch from '../utils/fetch';
import { getApiCDNBaseUrlV2 } from '../utils/url';

export type TDomainConfig = {
	showCheckoutFlow: boolean;
	userSubscriptionBox: {
		show: boolean;
	};
	showDownloadHeadoutApp: boolean;
	login: {
		showGoogleLoginButton: boolean;
		showWrapper: boolean;
		showAppleLoginButton: boolean;
	};
	showFooter: boolean;
	showFooterOnBookingFlow: boolean;
	faviconUrl: string;
	showWhyHeadoutBlock: boolean;
	showCashbackInfo: boolean;
	showSearch: boolean;
	host: string;
	logo: {
		showLogo: boolean;
		invertLogo: boolean;
		showPoweredLogo: boolean;
		logoUrl: string;
		redirectLink: string;
	};
	showHelpLink: boolean;
	showWishlist: boolean;
	payment: {
		enableApplePay: boolean;
	};
	id: number;
	showHeadoutPromise: boolean;
	disableLiveChat: boolean;
	showCitiesList: boolean;
	privacyPolicy: {
		link: string;
		show: boolean;
	};
	showHeadoutPitch: boolean;
	cashback: {
		showInfo: boolean;
	};
	domainLabel: string;
	homepageURL: string;
	termsOfUsage: {
		link: string;
		show: boolean;
	};
	name: string;
	SEO: {
		indexDomain: boolean;
	};
	category: {
		restrict: boolean;
	};
};

export const fetchDomainConfig = ({
	domain,
}: {
	domain: string;
}): Promise<TDomainConfig> => {
	let finalDomain = null;
	const customHeaders = new Headers();
	/** TODO: getApiCDNBaseUrlV2 is a function accepts redux string, passing empty for now.
	 *  This will have issues for distribution partners. */
	const url = `${getApiCDNBaseUrlV2()}/api/domain/`;

	switch (true) {
		case isDevelopmentEnvironment():
			finalDomain = process.env.NEXT_PUBLIC_BASE_URL;
			break;
		case isOnDemandEnv():
			// weirdly formatted to avoid ODE replacements.
			finalDomain = `https://WWW.test-headout.com`;
			finalDomain = finalDomain.toLowerCase();
			break;
		default:
			finalDomain = domain;
	}

	customHeaders.append(CUSTOM_HEADER.ORIGIN, finalDomain as string);
	const requestOptions = {
		headers: customHeaders,
	};

	return fetch(url, requestOptions)
		.then(response => response.json())
		.then(json => json)
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		});
};
