import { isAffiliate } from 'Utils/conciergeUtils';

import { LTD_COLLECTION_ID } from 'Constants/constants';

import { isDevelopmentEnvironment } from './envUtils';
import { getBaseUrl } from './urlUtils';

export const getWhitelistedCategoryIds = ({ host }: any) => {
	let subdomain = isDevelopmentEnvironment()
		? new URL(getBaseUrl() ?? '').host.split('.')[0] // for local development
		: host.split('.')[0];
	switch (subdomain) {
		case 'margotickets':
		case 'evanevans':
		case 'theatreland':
			return [String(LTD_COLLECTION_ID)];
		default:
			return null;
	}
};

export const isWhitelabel = ({ host }: { host?: string }) => {
	if (
		host?.includes('goheadout.com') ||
		host?.includes('online-tickets.co')
	) {
		return false;
	}
	switch (host) {
		case 'www.localhost.com':
		case 'localhost:4000':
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

export const isTheatreland = ({ host }: { host?: string }) =>
	host === 'theatreland.headout.com' ||
	host === 'theatreland.test-headout.com';

export const isExternalWhitelabel = ({ host }: { host?: string }) => {
	switch (host) {
		case 'book.tickets.co.uk':
		case 'margotickets.headout.com':
		case 'evanevans.headout.com':
		case 'evanevans.test-headout.com':
		case 'barcelonapass.headout.com':
		case 'theatreland.headout.com':
		case 'theatreland.test-headout.com':
			return true;
		default:
			return false;
	}
};

export const isNonHeadoutWhitelabel = ({ host }: { host?: string }) =>
	!(host?.includes('headout') || host?.includes('localhost')) ||
	isExternalWhitelabel({ host });

const showCashbackInfoSection = (cookies: Record<string, any>, host: string) =>
	!isAffiliate(cookies) && !isExternalWhitelabel({ host });

export const getHostPrimaryDomainName = (host?: string) =>
	host?.replace(/www.|book./g, '')?.toUpperCase();

export const isHeadoutHost = (host?: string) => {
	return host?.includes('www.headout.com');
};
