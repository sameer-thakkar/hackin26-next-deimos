import type { BaseRouter } from 'next/dist/shared/lib/router/router';
import Router from 'next/router';
import { setCookie } from 'nookies';
import queryParser from 'query-string';
import type { ParsedUrlQuery } from 'querystring';

import { getCookie } from 'Utils/cookieUtils';
import { read } from 'Utils/localStorageUtils';

import {
	ACTIVE_LANGUAGE_CODES,
	BOOKING_FLOW_STAGE,
	CANONICAL_QUERY_WHITELIST,
	COOKIE,
	FILTER_AND_SORT_KEYS,
	FILTER_SORT_AND_OFFSET_KEYS,
	FLEXIBLE_START_TIME,
	HEADOUT_HOST,
	NEXT_NEW_PRODUCTS_PAGINATION,
	QUERY_PARAM,
	REWRITE_NORMALISED_HREF_MAP,
	SORT_FILTER_KEYS,
} from 'Constants/constants';

import { hasValidPax } from './bookingFlowUtils';
import { formatToInventoryTime } from './dateUtils';
import {
	isProductionEnvironment,
	isServer,
	isTestingEnvironment,
} from './envUtils';
import { fromEntries } from './gen';
import { replaceNotAlphaNumbericWithHyphen } from './stringUtils';
import { validateDate, validateTime } from './validationUtils';

export const getWebPathString = (str?: string) =>
	str && replaceNotAlphaNumbericWithHyphen(str.toLowerCase());

/** Pathnames that resolve to the global home shell (`/` or `/en/` etc.). Used by logo + mweb sticky Explore. */
const ROOT_LIKE_PUBLIC_PATH_REGEX = /^\/(?:[a-z]{2}(?:-[a-z]+)?\/?)?$/;

export const isRootLikePublicPath = (url?: string): boolean => {
	if (!url) {
		return false;
	}

	try {
		const pathname = new URL(url, 'https://headout.test').pathname;
		return ROOT_LIKE_PUBLIC_PATH_REGEX.test(pathname);
	} catch {
		return false;
	}
};

export const getSEOLanguageLabel = (lang: string) => {
	const langInLowerCase = lang.toLowerCase();
	if (/zh[-_]hans/.test(langInLowerCase)) return 'zh-Hans';
	if (/zh[-_]hant/.test(langInLowerCase)) return 'zh-Hant';

	return langInLowerCase;
};

export const getApiString = (str: string) =>
	(str || '').toUpperCase().replace(/-/g, '_');

// Experimental allowlist: five product pages routed through the internal
// cluster URL for SSR perf measurement. Remove this set (and the
// isInternalUrlAllowed branch in getApiCDNBaseUrlV2) once the experiment
// concludes. Any slug rename silently disables the optimisation.
const INTERNAL_URL_ALLOWED_PATHS = new Set([
	'/summit-one-vanderbilt/the-ultimate-observation-decks-in-nyc-e-28953',
	'/national-tile-museum-tickets/national-tile-museum-tickets-with-optional-audio-guide-or-lisbon-city-card-e-19864',
	'/athens-acropolis-tickets/entry-tickets-to-athens-acropo-and-parthenon-with-audio-guide-e-12045',
	'/things-to-do-city-barcelona',
	'/borghese-gallery-tickets/borghese-gallery-entrance-tickets-e-3878',
]);

const isInternalUrlAllowed = (path: string): boolean => {
	const normalized = path.replace(/\/$/, '');
	// Strip language prefix to match against base paths. Handles bare 2-letter
	// codes (/en/, /fr/) as well as 2-letter-Script / 2-letter-Region forms
	// used elsewhere in the app (/zh-Hans/, /zh-Hant/, /pt-BR/).
	const withoutLang = normalized.replace(
		/^\/[a-z]{2}(?:-[A-Za-z]{2,4})?(?=\/)/,
		'',
	);
	return (
		INTERNAL_URL_ALLOWED_PATHS.has(normalized) ||
		INTERNAL_URL_ALLOWED_PATHS.has(withoutLang)
	);
};

/**
 * Returns internal host for server-side calls, else the public endpoint
 * Uses environment variables API_HOST_INTERNAL,
 *
 * @returns string - The api server location
 */
export const getApiBaseUrl = () => {
	// In Jest test environment, always use client-side behavior for API mocking
	const isJest = typeof process !== 'undefined' && process.env.JEST_WORKER_ID;
	if (isServer() && !isJest) {
		return process.env.API_BASE_URL_INTERNAL;
	}

	return ''; // i.e use Relative URL, cookies will be attached correctly in this case for WL.
};

export const getApiCDNBaseUrl = ({ state: _state = {} }) => {
	// In Jest test environment, always use client-side behavior for API mocking
	const isJest = typeof process !== 'undefined' && process.env.JEST_WORKER_ID;
	if (isServer() && !isJest) {
		return process.env.API_BASE_URL_INTERNAL;
	}
	return process.env.NEXT_PUBLIC_API_CDN_BASE_URL;
};

export const getApiCDNBaseUrlV2 = ({ state = {} }: { state?: any } = {}) => {
	// In Jest test environment, always use client-side behavior for API mocking
	const isJest = typeof process !== 'undefined' && process.env.JEST_WORKER_ID;
	if (isServer() && !isJest) {
		const currentPath = state?.serverStatus?.currentRequestPath || '';
		if (
			currentPath &&
			isInternalUrlAllowed(currentPath) &&
			(isProductionEnvironment() || isTestingEnvironment())
		) {
			return (
				process.env.API_BASE_URL_INTERNAL ||
				process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS
			);
		}
		return process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS;
	}
	return process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS;
};

export const getFirstQueryValue = (value: unknown) => {
	if (Array.isArray(value)) {
		return value[0];
	}

	return typeof value === 'string' ? value : undefined;
};

export const getPathLanguageCode = (path = '') => {
	const [firstSegment] = path.split('?')[0].split('/').filter(Boolean);
	const normalizedSegment = firstSegment?.toLowerCase();

	return normalizedSegment &&
		ACTIVE_LANGUAGE_CODES.includes(normalizedSegment)
		? normalizedSegment
		: null;
};

export const getApiCDNSearchUrl = ({
	state: _state = {},
}: { state?: any } = {}) => {
	return process.env.NEXT_PUBLIC_API_CDN_BASE_URL_SEARCH;
};

/**
 *
 * @returns string - The base URL of the server
 */
export const getBaseUrl = () => {
	return process.env.NEXT_PUBLIC_BASE_URL;
};

export const getBaseHost = () => process.env.NEXT_PUBLIC_BASE_HOST;

export const getBaseUrlWithLang = (lang?: string) => {
	return `${getBaseUrl()}${lang?.toLowerCase() !== 'en' ? `/${lang}` : ``}`;
};

export const getCategoryParams = (category: any) => {
	const { id, tags } = category;
	const tagsJoined = tags.join(',');
	return `tags=${tagsJoined}&categoryId=${id}`;
};

export const getQueryObject = (location: any) =>
	queryParser.parse(location?.search || '');

export const getQueryObjectFromUrl = (url: string) => {
	if (!url || !url.includes('?')) return {};
	const queryString = url.slice(url.indexOf('?') + 1);
	return queryParser.parse(queryString) || {};
};

export const getStringifiedQueryFromObject = (queryJson: any, options?: any) =>
	queryParser.stringify(queryJson, options);

export const addQueryParamToString = (
	query: string,
	param: Record<string, string>,
) => {
	let parsed = queryParser.parse(query);
	parsed = { ...parsed, ...param };
	return queryParser.stringify(parsed);
};

const getPathnameFromUrl = (url: string) => {
	try {
		return new URL(url).pathname;
	} catch {
		return url;
	}
};

export const getBookingLandingStageUrl = (url: any) => {
	const bookingUrl = url.replace('/tour/', '/book/');
	const { SELECT } = BOOKING_FLOW_STAGE;
	const pathname = getPathnameFromUrl(bookingUrl);
	const query = getQueryObjectFromUrl(bookingUrl);
	const selectPageQuery = Object.assign({}, query, { stage: SELECT });

	return `${pathname}?${getStringifiedQueryFromObject(selectPageQuery)}`;
};

export const isQueryValid = (query: Record<string, any>, queryParam: string) =>
	query && query[queryParam] && !Array.isArray(query[queryParam]);

export const getCurrencyFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.CURRENCY_CODE)
		? (query[QUERY_PARAM.CURRENCY_CODE] as any).toUpperCase()
		: null;
};

export const getLanguageFromUrl = (location: any) => {
	const query = getQueryObject(location);

	return isQueryValid(query, QUERY_PARAM.LANGUAGE_CODE)
		? (query[QUERY_PARAM.LANGUAGE_CODE] as any).toLowerCase()
		: null;
};

export const getDateFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.DATE) &&
		validateDate(query[QUERY_PARAM.DATE])
		? query[QUERY_PARAM.DATE]
		: null;
};

export const getTimeFromUrl = (location: any) => {
	const query = getQueryObject(location);
	if (isQueryValid(query, QUERY_PARAM.TIME)) {
		const time = query[QUERY_PARAM.TIME];
		if (time === FLEXIBLE_START_TIME) {
			return time;
		} else if (validateTime(time) && typeof time === 'string') {
			return formatToInventoryTime(time);
		}
	}
	return null;
};

export const getTourFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.TOUR_ID)
		? query[QUERY_PARAM.TOUR_ID]
		: null;
};

export const getVariantFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.VARIANT_ID)
		? query[QUERY_PARAM.VARIANT_ID]
		: null;
};

export const getPaxFromUrl = (location: any) => {
	const query = getQueryObject(location);
	if (query) {
		return fromEntries(
			Object.entries(query)
				.filter(
					([paramKey, paramValue]) =>
						paramKey
							.toLowerCase()
							.startsWith(QUERY_PARAM.PAX_PREFIX) &&
						!isNaN(Number(paramValue)),
				)
				.map(([paramKey, paramValue]) => [
					paramKey.slice(QUERY_PARAM.PAX_PREFIX.length),
					Math.round(Number(paramValue)),
				]),
		);
	}
	return null;
};

export const getTourDateFromUrl = (location: any, tourId: any) => {
	const query = getQueryObject(location);
	if (query) {
		const queryParam = `${QUERY_PARAM.DATE}.${tourId}`;
		return isQueryValid(query, queryParam) &&
			validateDate(query[queryParam])
			? query[queryParam]
			: null;
	}
	return null;
};

const getTourTimeFromUrl = (location: any, tourId: any) => {
	const query = getQueryObject(location);
	const queryParam = `${QUERY_PARAM.TIME}.${tourId}`;
	if (isQueryValid(query, queryParam)) {
		const time = query[queryParam];
		if (time === FLEXIBLE_START_TIME) {
			return time;
		} else if (validateTime(time) && typeof time === 'string') {
			return formatToInventoryTime(time);
		}
	}
	return null;
};

const getTourPaxFromUrl = (location: any, tourId: any) => {
	const query = getQueryObject(location);
	const queryParamPrefix = `${QUERY_PARAM.PAX_PREFIX}`;
	if (query) {
		return fromEntries(
			Object.entries(query)
				.filter(
					([paramKey, paramValue]) =>
						paramKey.toLowerCase().startsWith(queryParamPrefix) &&
						paramKey.toLowerCase().endsWith(tourId) &&
						!isNaN(Number(paramValue)),
				)
				.map(([paramKey, paramValue]) => [
					paramKey.slice(
						queryParamPrefix.length,
						-(String(tourId).length + 1),
					),
					Math.round(Number(paramValue)),
				]),
		);
	}
	return null;
};

export const getSourceFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.SOURCE)
		? query[QUERY_PARAM.SOURCE]
		: '';
};

export const getInstantCheckoutFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.INSTANT_CHECKOUT)
		? query[QUERY_PARAM.INSTANT_CHECKOUT]
		: '';
};

export const getSecureIdFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.SECURE_ID)
		? query[QUERY_PARAM.SECURE_ID]
		: null;
};

export const getRedirectResultFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.REDIRECT_RESULT)
		? query[QUERY_PARAM.REDIRECT_RESULT]
		: null;
};

export const getCouponCodeFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.COUPON_CODE)
		? query[QUERY_PARAM.COUPON_CODE]
		: null;
};

const getConversionTrackingParameterFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.TRACK_CONVERSION)
		? query[QUERY_PARAM.TRACK_CONVERSION]
		: null;
};

export const getQueryFromURLByName = (location: any, queryParam: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, queryParam) ? query[queryParam] : null;
};

export const getSelectorModalFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.SELECTOR)
		? query[QUERY_PARAM.SELECTOR]
		: null;
};

const getCreditCashbackFlagFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.CREDIT_CASHBACK)
		? query[QUERY_PARAM.CREDIT_CASHBACK]
		: null;
};

const getRetainParameterFromUrl = (location: any) => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.RETAIN)
		? query[QUERY_PARAM.RETAIN]
		: null;
};

export const getSanitizedPaxQuery = (people: any) => {
	if (hasValidPax(people)) {
		const { selectionMap, groupSize } = people;
		if (groupSize) {
			return {
				[`${QUERY_PARAM.PAX_PREFIX}groupSize`]: groupSize,
			};
		}
		return fromEntries(
			Object.entries(selectionMap).map(([paxType, paxSelection]) => [
				`${QUERY_PARAM.PAX_PREFIX}${paxType.toLowerCase()}`,
				paxSelection,
			]),
		);
	}
	return {};
};

export const getSanitizedTourPaxQuery = (
	people: Record<string, any> | null,
	tourId: string,
) => {
	if (people && hasValidPax(people)) {
		const { selectionMap, groupSize } = people;
		if (groupSize) {
			return {
				[`${QUERY_PARAM.PAX_PREFIX}groupSize.${tourId}`]: groupSize,
			};
		}
		return fromEntries(
			Object.entries(selectionMap).map(([paxType, paxSelection]) => [
				`${QUERY_PARAM.PAX_PREFIX}${paxType.toLowerCase()}.${tourId}`,
				paxSelection,
			]),
		);
	}
	return {};
};

export const getFilters = (location: any) => {
	const queryObject = getQueryObjectFromUrl(
		decodeURIComponent(location.search),
	);
	let filters = {};
	FILTER_AND_SORT_KEYS.forEach(key => {
		if (Object.prototype.hasOwnProperty.call(queryObject, key)) {
			filters = {
				...filters,
				[key]: queryObject[key],
			};
		}
	});
	return filters;
};

export const removeKeysBasedOnConstant = (
	query: Record<string, any>,
	constant: string[],
) => {
	const newQuery = Object.assign({}, query);
	constant.forEach(key => {
		delete newQuery[key];
	});
	return newQuery;
};

export const keepKeysBasedOnConstant = (
	query: Record<string, any>,
	constant: string[],
) => {
	const newQuery = {};

	constant.forEach((key: string) => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (query[key] !== undefined) newQuery[key] = query[key];
	});
	return newQuery;
};

/**
 * Maps dynamic Next.js URLs to their corresponding canonical URL patterns for rewrite normalization.
 * This function analyzes the href path and returns the appropriate pattern from REWRITE_NORMALISED_HREF_MAP.
 *
 * When adding new page types, ensure you:
 * 1. Add a regex pattern here to detect the route (e.g., /tour/, /cities/)
 * 2. Map it to the corresponding pattern in REWRITE_NORMALISED_HREF_MAP
 *
 * PS: Incase you face the back button issue on a page, adding the regex pattern here should fix it :)
 *
 * Examples:
 * - '/tour/paris-eiffel-tower' → '/:lang/:slug/(.*)e-:id(\\d+)/' (EXPERIENCE_PAGE)
 * - '/cities/paris' → '/:lang/(.*)city-:city/' (CITY_PAGE)
 * - '/category/museums' → '/:lang/(.*)ca-:id(\\d+)/' (CATEGORY_PAGE)
 */
const getRewriteNormalisedHrefFromCurrentHref = (href: string) => {
	if (/tour\//.test(href)) return REWRITE_NORMALISED_HREF_MAP.EXPERIENCE_PAGE;

	if (/cities\//.test(href)) return REWRITE_NORMALISED_HREF_MAP.CITY_PAGE;

	if (/category\//.test(href))
		return REWRITE_NORMALISED_HREF_MAP.CATEGORY_PAGE;

	// Handle collection pages
	if (/collection\//.test(href))
		return REWRITE_NORMALISED_HREF_MAP.COLLECTION_PAGE;

	// Handle places-to-visit pages
	if (/places-to-visit\//.test(href))
		return REWRITE_NORMALISED_HREF_MAP.PLACES_TO_VISIT_PAGE;

	return href;
};

/**
 * Updates the current page URL query string. Prefer `refreshPage: false` (default)
 * on GSSP-driven pages so the client syncs the address bar without re-running
 * `getServerSideProps`. Pass `refreshPage: true` only when you intentionally need
 * a full navigation / server reload.
 */
export const replacePageQuery = (
	query: Record<string, any>,
	refreshPage = false,
	options?: Record<string, any>,
) => {
	const locationPathName = Router.asPath.split('?')[0];
	const locationHref = Router.pathname;
	if (refreshPage) {
		Router.replace(
			{
				pathname: locationHref,
				query,
			},
			{ pathname: locationPathName, query },
			{ shallow: true },
		);
	} else {
		const queryString = getStringifiedQueryFromObject(query, options);
		const url = `${locationHref}${queryString ? `?${queryString}` : ''}`;
		const asPath = `${locationPathName}${
			queryString ? `?${queryString}` : ''
		}`;

		// NextJS internally handles routes for popState using this object (nextHistoryState), and renders the page accordingly.
		// if for any reason popState misbehaves, its probably because NextJS has changed
		// something under the hood (at the time of writing this NextJS was v9.5),
		// check the router module in NextJS and reverify the logic there and match it here.
		const nextHistoryState = {
			as: asPath,
			options: {
				shallow: true,
			},
			url: getRewriteNormalisedHrefFromCurrentHref(url),
			__N: true,
		};
		history.replaceState(nextHistoryState, '', asPath);
	}
};

// @ts-expect-error TS(7006): Parameter 'query' implicitly has an 'any' type.
export const pushPageQuery = (query, refreshPage = false, options) => {
	const url =
		typeof window !== 'undefined' ? window.location?.href : Router.asPath;
	const currentQuery = getQueryObjectFromUrl(url);
	const newQuery = {
		...currentQuery,
		...query,
	};
	const locationPathName = url.split('?')[0];
	const locationHref = Router.pathname;
	if (refreshPage) {
		Router.push(
			{
				pathname: locationHref,
				query: newQuery,
			},
			{ pathname: locationPathName, query: newQuery },
			{ shallow: true },
		);
	} else {
		const queryString = getStringifiedQueryFromObject(newQuery, options);
		const url = `${locationHref}${queryString ? `?${queryString}` : ''}`;
		const asPath = `${locationPathName}${
			queryString ? `?${queryString}` : ''
		}`;

		// NextJS internally handles routes for popState using this object (nextHistoryState), and renders the page accordingly.
		// if for any reason popState misbehaves, its probably because NextJS has changed
		// something under the hood (at the time of writing this NextJS was v9.5),
		// check the router module in NextJS and reverify the logic there and match it here.
		const nextHistoryState = {
			as: asPath,
			options: {
				shallow: true,
			},
			url: getRewriteNormalisedHrefFromCurrentHref(url),
			__N: true,
		};

		history.pushState(nextHistoryState, '', asPath);
	}
};

export const changePageQuery = (
	query: Record<string, any>,
	refreshPage = false,
	isNonBookingFlow = true,
) => {
	if (typeof window === 'undefined') return;

	const currentQuery = getQueryObjectFromUrl(
		typeof window !== 'undefined' ? window.location?.href : Router.asPath,
	);
	const dateFromStore = read('dateQuery');
	const timeFromStore = read('timeQuery');
	replacePageQuery(
		{
			...currentQuery,
			...query,
			...(isNonBookingFlow &&
				dateFromStore &&
				!(QUERY_PARAM.DATE in query) && {
					[QUERY_PARAM.DATE]: dateFromStore,
				}),
			...(isNonBookingFlow &&
				timeFromStore &&
				!(QUERY_PARAM.TIME in query) && {
					[QUERY_PARAM.TIME]: timeFromStore,
				}),
		},
		refreshPage,
	);
};

export const removePageQuery = (queryParam: any) => {
	if (typeof window === 'undefined') return;
	const currentQuery = getQueryObjectFromUrl(window.location?.href);
	const newQuery = fromEntries(
		Object.entries(currentQuery).filter(([param]) => param !== queryParam),
	);
	replacePageQuery({ ...newQuery }, false);
};

export const saveAffiliateParamsToCookies = () => {
	const queryParams = getQueryObjectFromUrl(Router.asPath);
	const affiliatePublicKey = queryParams[QUERY_PARAM.AFFILIATE_CODE];
	const partnerTraceId = queryParams[QUERY_PARAM.PARTNER_TRACE_ID];
	const impactClickId = queryParams[QUERY_PARAM.IMPACT_CLICK_ID];
	// Parse utm params from query Params
	const affiliateUtmInfo = Object.entries(queryParams)
		.filter(([key, _value]) => key.indexOf('utm_') > -1)
		.map(([key, value]) => `${key}=${value}`)
		.join('&');

	// Get sub_id for TravelPayouts links
	let travelPayoutsSubID;
	if (queryParams[QUERY_PARAM.SUB_ID]) {
		travelPayoutsSubID = queryParams[QUERY_PARAM.SUB_ID];
	}

	const affiliateCookieExpirationTime = 30 * 24 * 60 * 60; // 30 days
	const affiliateCookie = getCookie(COOKIE.AFFILIATE_CODE);
	const travelPayoutsSubIDCookie = getCookie(COOKIE.TRAVELPAYOUTS_SUB_ID);
	const impactCookie = getCookie(COOKIE.IMPACT_CLICK_ID);

	// Set partner trace ID to cookie - always override even if it exists.
	if (partnerTraceId) {
		setCookie(null, COOKIE.PARTNER_TRACE_ID, partnerTraceId as string, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});
	}

	// Set cookies when affiliate cookie is not present
	if (affiliatePublicKey && !affiliateCookie) {
		// @ts-expect-error TS(2345): Argument of type 'string | (string | null)[]' is n... Remove this comment to see the full error message
		setCookie(null, COOKIE.AFFILIATE_CODE, affiliatePublicKey, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});
		setCookie(null, COOKIE.AFFILIATE_UTM_INFO, affiliateUtmInfo, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});

		if (travelPayoutsSubID && !travelPayoutsSubIDCookie) {
			// @ts-expect-error TS(2345): Argument of type 'string | (string | null)[]' is n... Remove this comment to see the full error message
			setCookie(null, COOKIE.TRAVELPAYOUTS_SUB_ID, travelPayoutsSubID, {
				maxAge: affiliateCookieExpirationTime,
				path: '/',
			});
		}
	}
	// Set cookies when impact cookie is not present or if already set and the cookie value is different then reset the value
	if (
		(impactClickId && !impactCookie) ||
		(impactClickId && impactClickId !== impactCookie)
	) {
		// @ts-expect-error TS(2345): Argument of type 'string | (string | null)[]' is n... Remove this comment to see the full error message
		setCookie(null, COOKIE.IMPACT_CLICK_ID, impactClickId, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});
	}
};

// Extract parameters from URL for payment verification
const extractUrlParams = (location?: Location) => {
	const urlLocation =
		location || (typeof window !== 'undefined' ? window.location : null);

	if (!urlLocation) {
		return {
			secureId: null,
			redirectResult: null,
			redirectType: null,
			resultCode: null,
			ckoSessionId: null,
			localizedErrorMessage: null,
		};
	}

	// Helper function to ensure we return string or null
	const getQueryString = (param: string): string | null => {
		const value = getQueryFromURLByName(urlLocation, param);
		if (typeof value === 'string') {
			return value;
		}
		if (Array.isArray(value) && value.length > 0) {
			const firstValue = value[0];
			return typeof firstValue === 'string' ? firstValue : null;
		}
		return null;
	};

	return {
		secureId: getSecureIdFromUrl(urlLocation),
		redirectResult: getRedirectResultFromUrl(urlLocation),
		redirectType: getQueryString(QUERY_PARAM.REDIRECT),
		resultCode: getQueryString(QUERY_PARAM.RESULT_CODE),
		ckoSessionId: getQueryString(QUERY_PARAM.CKO_SESSION_ID),
		localizedErrorMessage: getQueryString(
			QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
		),
	};
};

export const removeMultiplePageQueries = (queryParams: string[] = []) => {
	const currentQuery = getQueryObjectFromUrl(
		typeof window !== 'undefined' ? window.location?.href : Router.asPath,
	);
	const newQuery = fromEntries(
		Object.entries(currentQuery).filter(
			([param]) => !queryParams.includes(param),
		),
	);
	replacePageQuery({ ...newQuery }, false);
};

/**
 * Checks if route pathname contains a location
 * @param stringToCheck
 * @param location
 * @return {boolean|*}
 */
export const doesCurrentRouteIncludeString = (
	stringToCheck: any,
	location: any,
) => {
	if (!location) {
		return false;
	}
	const { asPath } = location;
	return asPath?.includes(stringToCheck);
};

export const getHostName = (url: string) => {
	const match = url.match(/:\/\/(www[0-9]?\.)?(.[^/:]+)/i);
	if (
		match != null &&
		match.length > 2 &&
		typeof match[2] === 'string' &&
		match[2].length > 0
	) {
		return match[2];
	}
	return null;
};

export const replaceTestingEnvURLwithProductionURL = (url: string) => {
	const hostName = getHostName(url);
	if (hostName) {
		return url.replace(hostName, HEADOUT_HOST);
	}
	return url;
};

export const isNumericProductId = (id: number) => !isNaN(id);

export const constructCityURL = ({
	currentCityCode,
	citiesMap,
	lang = 'en',
}: {
	currentCityCode: string;
	citiesMap: Record<string, any>;
	lang?: string;
}) => {
	const apiLang = getApiString(lang);

	if (currentCityCode) {
		return citiesMap?.[currentCityCode]?.urlSlugs?.[apiLang];
	}
	return '/';
};

export const getLocationObjectFromRouter = (
	query: any,
	pathname: any,
	asPath: any,
) => ({
	query,
	pathname,
	search: asPath.indexOf('?') !== -1 ? `?${asPath.split('?')[1]}` : '',
	asPath,
	href: asPath.indexOf('?') === -1 ? asPath : `${asPath.split('?')[0]}`,
});

export const getCurrentUrl = (req: any) =>
	req && `${req.protocol}://${req.headers.host}${req.originalUrl}`;

export const addFilterAndSortingKeys = (query: Record<string, any>) => {
	const newQuery = {};
	FILTER_SORT_AND_OFFSET_KEYS.forEach(key => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (query[key]) newQuery[key] = query[key];
	});
	return newQuery;
};

export const isHomePageUrl = (pathname: string) =>
	pathname === '/' || pathname === '/[lang]';

export const isCollectionUrl = (pathname: string) =>
	pathname === '/[lang]/collection/[id]';

const isSubCategoryUrl = (pathname: string) =>
	pathname === '/[lang]/subcategory/[id]';

const isCategoryUrl = (pathname: string) =>
	pathname === '/[lang]/category/[id]';

export const isListPageUrl = (pathname: string) =>
	isCategoryUrl(pathname) ||
	isSubCategoryUrl(pathname) ||
	isCollectionUrl(pathname);

export const isCityPageUrl = (pathname: string) =>
	pathname === '/[lang]/cities/[city]';

const isAppDropsUrl = (pathname: string) => pathname.includes('/apps/drops');

export const isExperiencePageUrl = (pathname: string) =>
	pathname === '/[lang]/tour/[id]';

export const getWhitelistedCanonicalQueryParams = (queryStr: string) => {
	try {
		const queryObject = new URLSearchParams(queryStr);
		// @ts-expect-error TS(2802): Type 'IterableIterator<string>' can only be iterat... Remove this comment to see the full error message
		[...queryObject.keys()].forEach(key => {
			if (!CANONICAL_QUERY_WHITELIST.includes(key))
				queryObject.delete(key);
		});
		const stringQuery = queryObject.toString();
		return stringQuery ? `?${stringQuery}` : '';
	} catch {
		return '';
	}
};

export const getLowerCaseLangCodes = (code: string[]) =>
	code?.map(lang => lang.toLowerCase());

export const addQueryParamsToUrl = (
	url?: string,
	params: Record<string, any> = {},
) => {
	if (url) {
		const searchParamsObject = new URLSearchParams(url.split('?')[1] ?? '');
		if (Object.keys(params).length > 0) {
			for (const property in params) {
				const key = property;
				const value = params[property];
				searchParamsObject.set(key, value);
			}
		}
		const queryString = searchParamsObject.toString().length
			? `?${searchParamsObject.toString()}`
			: '';
		return `${url}${queryString}`;
	}

	return '';
};

export const checkRouteMatch = (routeToCheck: string, location: BaseRouter) => {
	const { asPath, pathname } = location || {};

	return asPath?.includes(routeToCheck) || pathname?.includes(routeToCheck);
};

export const getNakedDomain = (hostname: string) => {
	if (hostname.includes('localhost'))
		return hostname.split(':').at(0) as string;
	const sliceCount = hostname.includes('deimos.dev-headout') ? 2 : 1; // handle ODEs.
	const domainParts = hostname.split('.');
	const nakedDomain =
		domainParts.length === 2
			? hostname
			: hostname.split('.').slice(sliceCount).join('.');
	return nakedDomain;
};

const isManageBookingPageUrl = (pathname: string) =>
	Boolean(pathname?.includes('/manage-booking/'));

export const isPayNowPageUrl = (pathnameOrUrl?: string): boolean => {
	const urlToCheck =
		pathnameOrUrl ||
		(typeof window !== 'undefined' ? window.location.pathname : '');
	return (
		Boolean(urlToCheck?.includes('/payment/')) &&
		!urlToCheck?.includes('/payment/retry/') &&
		!urlToCheck?.includes('/payment/verification/')
	);
};

export const isHelpPageUrl = (pathname: string): boolean =>
	Boolean(pathname?.includes('/help'));

export const isCartRecommendationsPageUrl = (pathname: string): boolean =>
	Boolean(pathname?.includes('/recommendations'));

const isProfilePageUrl = (pathname: string): boolean =>
	Boolean(pathname?.includes('/profile'));

export const isConfirmationPageUrl = (pathname: string): boolean =>
	Boolean(pathname?.includes('/confirmation'));

export const getPageNumberFromPageSortingParams = (
	pageSortingParams: string,
	limit: number = NEXT_NEW_PRODUCTS_PAGINATION,
) => {
	try {
		const queryObject = new URLSearchParams(pageSortingParams);
		const pageNo = parseInt(queryObject.get(QUERY_PARAM.LIMIT)!) / limit;
		return pageNo ? pageNo : null;
	} catch (e) {
		return null;
	}
};

export const hasUrlSortingParams = (pageSortingParams: string) => {
	const queryObject = new URLSearchParams(pageSortingParams);
	return (
		queryObject.has(SORT_FILTER_KEYS[0]) ||
		queryObject.has(SORT_FILTER_KEYS[1])
	);
};

export const getSanitizedQueryParams = (
	queryParams: Record<string, any>,
	allowedKeys: string[],
) => {
	let newQueryObj = {};

	Object.keys(queryParams).forEach(key => {
		if (allowedKeys.includes(key)) {
			newQueryObj = {
				...newQueryObj,
				[key]: queryParams[key],
			};
		}
	});

	return newQueryObj;
};

export const getFaviconUrl = (
	size:
		| '1024x1024'
		| '512x512'
		| '384x384'
		| '180x180'
		| '192x192'
		| '144x144'
		| '96x96'
		| '64x64'
		| '48x48'
		| '32x32'
		| '16x16',
) => {
	return `https://www.headout.com/static/favicons/favicon-${size}.png`;
};

export const getWhiteLabelFaviconUrl = (size: 16 | 32 | 48): string => {
	// Headout favicons for white-labels
	const HO_FAVICONS: Record<16 | 32 | 48, string> = {
		16: 'https://cdn-imgix-open.headout.com/logo/ho-favicon-16.png',
		32: 'https://cdn-imgix-open.headout.com/logo/ho-favicon-32.png',
		48: 'https://cdn-imgix-open.headout.com/logo/ho-favicon-48.png',
	};

	return HO_FAVICONS[size];
};

/**
 * Normalizes a URL by removing trailing slashes for comparison purposes
 * @param url - The URL to normalize
 * @returns The normalized URL without trailing slashes
 */
export const normalizeUrl = (url: string): string => {
	if (!url) return '';
	return url.replace(/\/$/, '');
};

/**
 * Ensures the given URL ends with a trailing slash.
 * Counterpart of `normalizeUrl` which strips trailing slashes.
 */
export const ensureTrailingSlash = (url: string): string => {
	if (!url) return url;
	return url.endsWith('/') ? url : `${url}/`;
};

export const shouldShowVerificationLoader = (
	previousRoute: string,
): boolean => {
	if (previousRoute && previousRoute.includes('/payment/verification')) {
		return true;
	}

	return false;
};

/**
 * Merges additional query param strings (e.g., "&currency=USD", "&language=en") into a parsed params object.
 * This prevents duplicate params when building the final query string.
 *
 * @param parsedParams - The parsed query params object
 * @param additionalParams - Array of param strings to merge (e.g., ["&currency=USD", "&language=en"])
 * @returns The merged params object
 */
export const mergeQueryParams = (
	parsedParams: queryParser.ParsedQuery<string>,
	additionalParams: string[],
): queryParser.ParsedQuery<string> => {
	const merged = { ...parsedParams };

	additionalParams.forEach(paramString => {
		// Skip empty strings or strings that don't start with '&'
		if (!paramString || !paramString.startsWith('&')) {
			return;
		}

		// Remove the leading '&' and parse the param string
		const paramStringWithoutAmpersand = paramString.substring(1);
		if (!paramStringWithoutAmpersand) {
			return;
		}

		const parsedAdditional = queryParser.parse(paramStringWithoutAmpersand);

		// Merge into the main params object (overwrites existing values)
		Object.assign(merged, parsedAdditional);
	});

	return merged;
};

export const getUrlSlugByLang = ({
	urlSlugs,
	lang = 'en',
}: {
	urlSlugs?: Record<string, string>;
	lang?: string;
}) => urlSlugs?.[getApiString(lang) || 'EN'];

export const getQueryParamsFromPath = (queryString: any) => {
	let query: Record<string, any> = {};
	queryString
		.split('?')[1]
		?.split('&')
		.map(
			(param: any) => (query[param.split('=')[0]] = param.split('=')[1]),
		);
	return query;
};

export const isOldQueryParameter = (query: any) => {
	const newQueryParamsList = ['limit', 'offset'];
	return Object.keys(query).some(key => !newQueryParamsList.includes(key));
};

/**
 * Extracts specific query parameters for URL redirects.
 * Currently handles bypassCache and payloadPreview parameters used for preview/cache bypass scenarios.
 * Removes trailing slashes from parameter values to prevent URL encoding issues.
 * @param query - The query object from Next.js router
 * @returns Object containing the query parameters with trailing slashes removed
 */
export const getPayloadPreviewRedirectQueryParams = (query: ParsedUrlQuery) => {
	const redirectQueryParams: Record<string, string> = {};
	const { bypassCache, payloadPreview } = query;

	if (bypassCache && typeof bypassCache === 'string') {
		redirectQueryParams.bypassCache = normalizeUrl(bypassCache);
	}

	if (payloadPreview && typeof payloadPreview === 'string') {
		redirectQueryParams.payloadPreview = normalizeUrl(payloadPreview);
	}

	return redirectQueryParams;
};

/**
 * Returns a human-readable screen name for analytics based on the pathname.
 * Uses the pathname template (e.g. '/[lang]/tour/[id]') rather than the resolved URL,
 * so matching is consistent across all locales and dynamic segments.
 *
 * NOTE: Some page types may be missing from this mapping. Add new cases above the
 * `default` as new routes are introduced.
 */
export const getScreenName = (pathname: string): string => {
	switch (true) {
		case isHomePageUrl(pathname):
			return 'Home';
		case isExperiencePageUrl(pathname):
			return 'Experience';
		case isCategoryUrl(pathname):
			return 'Category';
		case isSubCategoryUrl(pathname):
			return 'Subcategory';
		case isCollectionUrl(pathname):
			return 'Collection';
		case isCityPageUrl(pathname):
			return 'City';
		case pathname.includes('/search'):
			return 'Search';
		default:
			return pathname;
	}
};
