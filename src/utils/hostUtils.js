import { isAffiliate } from 'Utils/conciergeUtils';

import { HEADOUT_DOMAIN, LTD_COLLECTION_ID } from 'Constants/constants';

import { isDevelopmentEnvironment } from './envUtils';
import { getBaseUrl } from './urlUtils';

export const getWhitelistedCategoryIds = ({ host }) => {
	let subdomain = isDevelopmentEnvironment
		? new URL(getBaseUrl()).host.split('.')[0] // for local development
		: host.split('.')[0];
	switch (subdomain) {
		case 'margotickets':
		case 'evanevans':
			return [String(LTD_COLLECTION_ID)];
		default:
			return null;
	}
};

export const isWhitelabel = ({ host }) => {
	if (host.includes('goheadout.com') || host.includes('online-tickets.co')) {
		return false;
	}
	switch (host) {
		case 'www.localhost.com':
		case 'www.test-headout.com':
		case 'www.stage-headout.com':
		case 'next-deimos.test-headout.internal':
		case 'next-deimos.headout.internal':
		case 'www.headout.com': {
			return false;
		}
		default:
			return true;
	}
};

export const isExternalWhitelabel = ({ host }) => {
	switch (host) {
		case 'book.tickets.co.uk':
		case 'margotickets.headout.com':
		case 'evanevans.headout.com':
		case 'evanevans.test-headout.com':
		case 'barcelonapass.headout.com':
			return true;
		default:
			return false;
	}
};

export const isNonHeadoutWhitelabel = ({ host }) =>
	!(host.includes('headout') || host.includes('localhost')) ||
	isExternalWhitelabel({ host });

export const checkNoIndex = ({ host, isNoIndex }) =>
	host !== HEADOUT_DOMAIN || isNoIndex;

export const showCashbackInfoSection = (cookies, host) =>
	!isAffiliate(cookies) && !isExternalWhitelabel({ host });

export const getHostPrimaryDomainName = host =>
	host?.split('.')?.slice(-2)?.join('.')?.toUpperCase();
