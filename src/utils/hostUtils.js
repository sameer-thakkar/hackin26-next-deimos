import { HEADOUT_DOMAIN } from 'Constants/constants';
import { isAffiliate } from 'Utils/conciergeUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

export const getWhitelistedCategoryIds = ({ host }) => {
	const subdomain = host.split('.')[0];
	switch (subdomain) {
		case 'margotickets':
		case 'evanevans':
			return ['167'];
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

export const getHostDisplayName = host =>
	host
		?.split('.')?.[1]
		?.split('-')
		?.map(str => capitalizeFirstLetter(str))
		?.join(' ');
