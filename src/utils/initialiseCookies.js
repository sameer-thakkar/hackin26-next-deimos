import 'isomorphic-fetch';
import cookie from 'cookie';
import cookies from 'nookies';
import { Map } from 'immutable';
import { COOKIE, TIME } from 'Constants/constants';
import { getQueryObjectFromUrl } from './urlUtils';
import fetch from './fetchWrapper';
import { log, error } from './logUtils';

/**
 * initiates the cookies in response from request
 * @returns function returning Promise that resolves to same object as the input
 * @param req
 * @param res
 * @param context
 */
const initCookies = async (req, res, context) => {
	try {
		const allCookies = cookies.get(context);
		// set display traffic cookie if it came from display traffic
		if (
			!allCookies[COOKIE.IS_DISPLAY_TRAFFIC] &&
			req.url.indexOf('channel=display') !== -1
		) {
			cookies.set(context, COOKIE.IS_DISPLAY_TRAFFIC, true, {
				httpOnly: false,
				path: '/',
				maxAge: TIME.IN_MINUTES * 30,
			});
		}

		// set User-Agent Cookie (Hacky way to check IE from Server Side)
		if (req.headers['user-agent']) {
			cookies.set(context, COOKIE.USER_AGENT, req.headers['user-agent'], {
				httpOnly: false,
				path: '/',
				maxAge: TIME.SECONDS_IN_YEARS,
			});
		}

		const query = getQueryObjectFromUrl(req.url);
		if (query) {
			if (query.currency) {
				cookies.set(context, COOKIE.CURRENT_CURRENCY, query.currency, {
					httpOnly: false,
					path: '/',
				});
			}
			if (query.jpn) {
				cookies.set(context, COOKIE.JPN_SESSION_ID, query.jpn, {
					httpOnly: false,
					path: '/',
					maxAge: 10 * TIME.IN_DAYS,
				});
			}
		}
		// sanitize cookies
		new Map(allCookies).forEach((value, key) => {
			if ([...value].some(char => char.charCodeAt(0) > 127)) {
				cookies.destroy(context, key);
			}
		});
	} catch (err) {
		log(err);
	}
};

export default initCookies;
