export const showPoweredByLogo = ({ host }) => {
	const subdomain = host.split('.')[0];
	switch (subdomain) {
		case 'margotickets':
		case 'evanevans':
			return true;
		default:
			return false;
	}
};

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

export const showCategories = ({ host }) =>
	!getWhitelistedCategoryIds({ host });

export const getWhitelistedCategoryUrl = ({ host }) => {
	const whitelistedCategoryIds = getWhitelistedCategoryIds({ host });
	if (whitelistedCategoryIds) {
		return `/category/${whitelistedCategoryIds[0]}/`;
	}
	return null;
};

export const getRedirectUrlForRestrictedDomain = ({ host }) => {
	const subdomain = host.split('.')[0];
	switch (subdomain) {
		case 'book':
			return `http://${host.replace('book.', 'www.')}`;
		case 'barcelonapass':
			return 'https://www.barcelonapass.com/';
		default:
			return null;
	}
};

export const isWhitelabel = ({ host }) => {
	switch (host) {
		case 'www.localhost.com':
		case 'www.test-headout.com':
		case 'www.stage-headout.com':
		case 'www.headout.com': {
			return false;
		}
		default:
			return false;
	}
};

export const isNonHeadoutWhitelabel = ({ host }) =>
	!(host.includes('headout') || host.includes('localhost'));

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
