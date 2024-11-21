export const getHost = (headers: Headers) => headers.get('host') || '';

export const getDomainFromHost = (host: string) => `https://${host}`;

export const isWhitelabel = ({ host }: { host?: string }) => {
	if (
		host?.includes('goheadout.com') ||
		host?.includes('online-tickets.co') ||
		host?.includes('dev-headout.com')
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
		default: {
			return true;
		}
	}
};

export const getNakedDomain = (hostname: string) => {
	if (hostname.includes('localhost'))
		return hostname.split(':').at(0) as string;
	const sliceCount = hostname.includes('deimos.test-headout') ? 2 : 1; // handle ODEs.
	const domainParts = hostname.split('.');
	const nakedDomain =
		domainParts.length === 2
			? hostname
			: hostname.split('.').slice(sliceCount).join('.');
	return nakedDomain;
};
