import { isAffiliate } from 'Utils/conciergeUtils';

import { LTD_COLLECTION_ID, whitelabelDomains } from 'Constants/constants';

import { isDevelopmentEnvironment } from './envUtils';
import { getBaseUrl } from './urlUtils';

export const getWhitelistedCategoryIds = ({ host }: any) => {
	let subdomain = isDevelopmentEnvironment()
		? new URL(getBaseUrl() ?? '').host.split('.')[0] // for local development
		: host.split('.')[0];
	switch (subdomain) {
		case 'margotickets':
		case 'evanevans':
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

export const isExternalWhitelabel = ({ host }: { host?: string }) => {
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

export const isNonHeadoutWhitelabel = ({ host }: { host?: string }) =>
	!(host?.includes('headout') || host?.includes('localhost')) ||
	isExternalWhitelabel({ host });

export const showCashbackInfoSection = (
	cookies: Record<string, any>,
	host: string,
) => !isAffiliate(cookies) && !isExternalWhitelabel({ host });

export const getHostPrimaryDomainName = (host?: string) =>
	host?.replace(/www.|book./g, '')?.toUpperCase();

export const getWhitelabeledHostBasicInfo = (actualHost: string) => {
	const queryParams = new URLSearchParams(
		typeof window !== 'undefined' ? window.location.search : '',
	);
	const testHost = queryParams.get('testHost');
	let host = testHost ?? actualHost;
	const defaultInfo = {
		brandName: 'Headout',
	};

	if (!host) return defaultInfo;

	switch (true) {
		case host.includes(whitelabelDomains.portoTickets):
			return {
				brandName: 'Porto Tickets',
			};
		case host.includes(whitelabelDomains.abudhabiTickets):
			return {
				brandName: 'Abu Dhabi Tickets',
			};

		case host.includes(whitelabelDomains.londonTickets):
			return {
				brandName: 'London Tickets',
			};
		case host.includes(whitelabelDomains.osakaTickets):
			return {
				brandName: 'Osaka Tickets',
			};
		case host.includes(whitelabelDomains.pompeiiTickets):
			return {
				brandName: 'Pompeii Tickets',
			};
		default:
			return defaultInfo;
	}
};

export const checkIfWhitelabelledHost = (host?: string) => {
	if (!host) return false;

	switch (true) {
		case host.includes(whitelabelDomains.londonTickets):
		case host.includes(whitelabelDomains.osakaTickets):
		case host.includes(whitelabelDomains.abudhabiTickets):
		case host.includes(whitelabelDomains.portoTickets):
		case host.includes(whitelabelDomains.pompeiiTickets):
			return true;
		default:
			return false;
	}
};

export const replaceUrlWithWhitelabelHost = (url: string, host: string) => {
	return url.replace(process.env.NEXT_PUBLIC_BASE_URL!, host);
};
