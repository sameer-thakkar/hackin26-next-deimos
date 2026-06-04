import {
	NON_WHITELABEL_HOST_MARKERS,
	NON_WHITELABEL_HOSTS,
} from 'Constants/hostAllowlist';

export const isWhitelabel = ({ host }: { host?: string }) => {
	if (!host) {
		return false;
	}
	if (NON_WHITELABEL_HOST_MARKERS.some(marker => host.includes(marker))) {
		return false;
	}
	return !NON_WHITELABEL_HOSTS.includes(
		host as (typeof NON_WHITELABEL_HOSTS)[number],
	);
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

export const getHostPrimaryDomainName = (host?: string) =>
	host?.replace(/www.|book./g, '')?.toUpperCase();

export const isHeadoutHost = (host?: string) => {
	return host?.includes('www.headout.com');
};
