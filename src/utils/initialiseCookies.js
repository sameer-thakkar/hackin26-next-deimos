import 'isomorphic-fetch';
import cookie from 'js-cookie';
import { Map } from 'immutable';
import { COOKIE, HEADER, TIME } from 'Constants/constants';
import UrlUtils from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import nextCookie from "next-cookies";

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
    if (req.headers['user-agent']) {
        res.cookie(COOKIE.USER_AGENT, req.headers['user-agent'], {
            httpOnly: false,
            path: '/',
            maxAge: TIME.SECONDS_IN_YEARS,
        });
    }
};

/**
 * initiates the cookies in response from request
 * @returns function returning Promise that resolves to same object as the input
 * @param req
 * @param res
 * @param allCookies
 */
const initCookies  = (req, res, allCookies) => {
    try {
        // if (!allCookies[COOKIE.SANDBOX_ID]) {
        //     fetch(`${UrlUtils.getApiBaseUrl()}/api/v1/session/ping`, {
        //         headers: {
        //             ...req.headers,
        //             Accept: 'application/json',
        //         },
        //     })
        //         .then(response => {
        //             console.log("response", response);
        //             const sandboxId = response.headers.get(HEADER.SANDBOX_ID);
        //             if (sandboxId) {
        //                 Cookies.set(COOKIE.SANDBOX_ID, sandboxId, {
        //                     httpOnly: false,
        //                     path: '/',
        //                     maxAge: TIME.SECONDS_IN_YEARS,
        //                 });
        //             }
        //             return response;
        //         })
        //         .catch(err => {
        //             LogUtils.error(err);
        //         });
        // }
        // set display traffic cookie if it came from display traffic
        if (
            !allCookies[COOKIE.IS_DISPLAY_TRAFFIC] &&
            req.url.indexOf('channel=display') !== -1
        ) {
            cookie.set(COOKIE.IS_DISPLAY_TRAFFIC, true, {
                httpOnly: false,
                path: '/',
                maxAge: TIME.IN_MINUTES * 30,
            });
        }

        // set User-Agent Cookie (Hacky way to check IE from Server Side)
        if (req.headers['user-agent']) {
            cookie.set(COOKIE.USER_AGENT, req.headers['user-agent'], {
                httpOnly: false,
                path: '/',
                maxAge: TIME.SECONDS_IN_YEARS,
            });
        }

        const query = UrlUtils.getQueryObjectFromUrl(req.url);
        if (query) {
            if (query.currency) {
                cookie.set(COOKIE.CURRENT_CURRENCY, query.currency, {
                    httpOnly: false,
                    path: '/',
                });
            }
            if (query.jpn) {
                cookie.set(COOKIE.JPN_SESSION_ID, query.jpn, {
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
                cookie.remove(key);
            }
        });
        console.log('init cookies done');
    } catch (err) {
        console.log(err);
    }
};

export default initCookies;
