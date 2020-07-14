import { Map } from 'immutable';
import { COOKIE, HEADER, TIME } from 'Constants/constants';
import { getApiBaseUrl, getQueryObjectFromUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import ServerUtils from './serverUtils';

const setDisplayTrafficCookie = (req, res) => {
	if (
		!req.cookies[COOKIE.IS_DISPLAY_TRAFFIC] &&
		req.url.indexOf('channel=display') !== -1
	) {
		res.cookie(COOKIE.IS_DISPLAY_TRAFFIC, true, {
			httpOnly: false,
			path: '/',
			maxAge: TIME.IN_MINUTES * 30,
		});
	}
};

const setUserAgentCookie = (req, res) => {
	if (!req.cookies[COOKIE.USER_AGENT] && req.headers['user-agent']) {
		res.cookie(COOKIE.USER_AGENT, req.headers['user-agent'], {
			httpOnly: false,
			path: '/',
			maxAge: TIME.SECONDS_IN_YEARS,
		});
	}
};

/**
 * initiates the cookies in response from request
 * @param req request object
 * @param res response class
 * @param next
 * @returns function returning Promise that resolves to same object as the input
 */
const initCookies = () => (req, res, next) => {
	try {
		if (!req.cookies[COOKIE.SANDBOX_ID]) {
			fetch(`${getApiBaseUrl()}/api/v1/session/ping`, {
				headers: {
					...req.header,
					Accept: 'application/json',
				},
			})
				.then((response) => {
					const sandboxId = response.headers.get(HEADER.SANDBOX_ID);
					if (sandboxId) {
						req.universalCookies.set(COOKIE.SANDBOX_ID, sandboxId, {
							httpOnly: false,
							path: '/',
							maxAge: TIME.SECONDS_IN_YEARS,
						});
					}
					return response;
				})
				.catch((err) => {
					LogUtils.error(err);
				});
		}

		// set display traffic cookie if it came from display traffic
		setDisplayTrafficCookie(req, res);

		// set User-Agent Cookie (Hacky way to check IE from Server Side)
		setUserAgentCookie(req, res);

		const query = getQueryObjectFromUrl(req.url);
		if (query) {
			if (query.currency) {
				res.cookie(COOKIE.CURRENT_CURRENCY, query.currency, {
					httpOnly: false,
					path: '/',
				});
			}
			if (query.jpn) {
				res.cookie(COOKIE.JPN_SESSION_ID, query.jpn, {
					httpOnly: false,
					path: '/',
					maxAge: 10 * TIME.IN_DAYS,
				});
			}
		}

		// sanitize cookies
		new Map(req.cookies).forEach((value, key) => {
			if ([...value].some((char) => char.charCodeAt(0) > 127)) {
				ServerUtils.logger.debug('deleting cookie', key);
				res.clearCookie(key);
			}
		});
		ServerUtils.logger.debug('init cookies done', req.id);
		next();
	} catch (err) {
		next(err);
	}
};

export default initCookies;
