import type { NextApiRequest, NextApiResponse } from 'next';
import cookie from 'nookies';

import { getPostRequest } from 'Utils/fetchUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import {
	getApiBaseUrl,
	getNakedDomain,
	getPublicHostFromHeaders,
} from 'Utils/urlUtils';

import { COOKIE } from 'Constants/constants';

function handler(req: NextApiRequest, res: NextApiResponse) {
	const { token, redirectUrl }: { token?: string; redirectUrl?: string } =
		req.query;

	const renderTokenError = (e: Error) => {
		// eslint-disable-next-line no-console
		console.trace(e);
		res.redirect('/invalid-token.html');
	};

	const setUserCookieAndRedirect = (response: any) => {
		const { accessToken } = response;

		// By default, res.cookie sets encoded value due to limited character set.
		// Setting it to return string. As ideal solution, we should have encoded cookies.
		const nakedDomain = getNakedDomain(
			getPublicHostFromHeaders(req?.headers),
		);
		cookie.set({ res }, COOKIE.HEADOUT_ACCESS_TOKEN, accessToken, {
			domain: nakedDomain,
			path: '/',
			encode: str => str,
			secure: true,
			httpOnly: true,
		});
		cookie.set({ res }, COOKIE.IS_SIGNED_IN, 'true', {
			domain: nakedDomain,
			path: '/',
			secure: true,
		});
		cookie.set({ res }, COOKIE.USER_PROFILE_TYPE, 'CUSTOMER', {
			domain: nakedDomain,
			path: '/',
			secure: true,
		});
		cookie.set({ res }, COOKIE.LOGIN_SUCCESS_TRACKER, 'true', {
			domain: nakedDomain,
			path: '/',
			secure: true,
		});

		// If redirect url is not present, redirect to root url
		res.redirect(redirectUrl || '/');
	};

	// In case token or redirectUrl is not present, send an error page
	if (!token) renderTokenError(new Error('Token not found'));

	const request = getPostRequest({ token });

	fetchWrapper(`${getApiBaseUrl()}/api/v3/account/token/login`, request)
		.then(response => response.json())
		.then(jsonResponse => setUserCookieAndRedirect(jsonResponse))
		.catch(e => renderTokenError(e));
}

export default handler;
