import type { NextApiRequest, NextApiResponse } from 'next';

import { getApiBaseUrl, getBaseHost } from 'Utils/urlUtils';

import { COOKIE, HEADER, TIME } from 'Constants/constants';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	const { cookies: reqCookies } = req;
	if (reqCookies[COOKIE.SANDBOX_ID]) {
		return res.send(null);
	}

	const requestHeaders: HeadersInit = new Headers();
	Object.keys(requestHeaders).forEach(header => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		requestHeaders.set(header, requestHeaders[header]);
	});
	requestHeaders.set('Accept', 'application/json');

	try {
		const response = await fetch(`${getApiBaseUrl()}/api/v1/session/ping`, {
			headers: requestHeaders,
		});

		const hsid = response.headers.get(HEADER.SANDBOX_ID);
		const host = getBaseHost();
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		const nakedDomainParts = host.split('.');
		const nakedDomain =
			nakedDomainParts.length > 1
				? nakedDomainParts.slice(1, nakedDomainParts.length).join('.')
				: host;

		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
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
