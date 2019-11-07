import 'isomorphic-fetch';
import cookies from 'nookies';
import { Map } from 'immutable';
import { COOKIE, HEADER, TIME } from 'Constants/constants';
import UrlUtils from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';

/**
 * initiates the cookies in response from request
 * @returns function returning Promise that resolves to same object as the input
 * @param req
 * @param res
 * @param context
 */
const initCookies  = (req, res, context) => {
    try {
        const allCookies = cookies.get(context);
        if (!allCookies[COOKIE.SANDBOX_ID]) { // FIX ME
            // fetch(`${UrlUtils.getApiBaseUrl()}/api/v1/session/ping`, {
            //     headers: {
            //         ...req.headers,
            //         Accept: 'application/json',
            //     },
            // })
            //     .then(response => {
            //         console.log("response", response);
            //         const sandboxId = response.headers.get(HEADER.SANDBOX_ID);
            //         if (sandboxId) {
            //             cookies.set(context, COOKIE.SANDBOX_ID, sandboxId, {
            //                 httpOnly: false,
            //                 path: '/',
            //                 maxAge: TIME.SECONDS_IN_YEARS,
            //             });
            //         }
            //         return response;
            //     })
            //     .catch(err => {
            //         LogUtils.error(err);
            //     });
        }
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

        const query = UrlUtils.getQueryObjectFromUrl(req.url);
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
                console.log('deleting cookie', key);
                cookies.destroy(context, key);
            }
        });
    } catch (err) {
        console.log(err);
    }
};

export default initCookies;
