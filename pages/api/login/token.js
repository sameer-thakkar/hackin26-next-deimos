import { COOKIE } from 'Constants/constants';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import fetchWrapper from 'Utils/fetchWrapper';

export default function handler(req, res) {
	const { token, redirectUrl } = req.query;

	const renderTokenError = () => {
		res.redirect('/invalid-token.html');
	};

	const setUserCookieAndRedirect = response => {
		const { accessToken } = response;

		// By default res.cookie sets encoded value due to limited character set.
		// Setting it to return string. As ideal solution, we should have encoded cookies.

		res.cookie(COOKIE.HEADOUT_ACCESS_TOKEN, accessToken, {
			encode: string => string,
			domain: `.${req.hostname.replace('www.', '')}`,
		});
		res.cookie(COOKIE.IS_SIGNED_IN, 'true');
		res.cookie(COOKIE.USER_PROFILE_TYPE, 'CUSTOMER');

		// If redirect url is not present, redirect to root url
		res.redirect(redirectUrl || '/');
	};

	// In case token or redirectUrl is not present, send an error page
	if (!token) renderTokenError();

	const request = getPostRequest({ token });

	fetchWrapper(`${getApiBaseUrl()}/api/v3/account/token/login`, request)
		.then(response => response.json())
		.then(jsonResponse => setUserCookieAndRedirect(jsonResponse))
		.catch(() => renderTokenError());
}
