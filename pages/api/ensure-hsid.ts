import { NextApiRequest, NextApiResponse } from 'next';
import cookies from 'nookies';
import { COOKIE, HEADER, TIME } from 'Constants/constants';
import { getApiBaseUrl, getBaseHost } from 'Utils/urlUtils';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	const { cookies: reqCookies } = req;
	if (reqCookies[COOKIE.SANDBOX_ID]) {
		return res.send(null);
	}

	const requestHeaders: HeadersInit = new Headers();
	Object.keys(requestHeaders).forEach(header => {
		requestHeaders.set(header, requestHeaders[header]);
	});
	requestHeaders.set('Accept', 'application/json');

	try {
		const response = await fetch(`${getApiBaseUrl()}/api/v1/session/ping`, {
			headers: requestHeaders,
		});

		const hsid = response.headers.get(HEADER.SANDBOX_ID);
		const host = getBaseHost();
		const nakedDomainParts = host.split('.');
		const nakedDomain =
			nakedDomainParts.length > 1
				? nakedDomainParts.slice(1, nakedDomainParts.length).join('.')
				: host;

		const domain = nakedDomain.includes('localhost:') ? null : nakedDomain;
		const cookieProps = {
			domain,
			httpOnly: false,
			path: '/',
			maxAge: TIME.SECONDS_IN_YEARS,
			sameSite: 'None',
		};

		res.json({ hsid, cookieProps });
	} catch (e) {
		res.status(500).send(e);
	}
};

export default handler;
