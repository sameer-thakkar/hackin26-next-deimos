import Router from 'next/router';
import { setCookie } from 'nookies';
import queryParser from 'query-string';

import { getCookie } from 'Utils/cookieUtils';
import { read } from 'Utils/localStorageUtils';

import {
	CANONICAL_QUERY_WHITELIST,
	COOKIE,
	FILTER_AND_SORT_KEYS,
	FILTER_SORT_AND_OFFSET_KEYS,
	FLEXIBLE_START_TIME,
	PRODUCT_BOOKING_STAGE,
	QUERY_PARAM,
	REWRITE_NORMALISED_HREF_MAP,
	UserProfileTypes,
} from 'Constants/constants';

import { hasValidPax } from './bookingFlowUtils';
import { formatToInventoryTime } from './dateUtils';
import { isServer } from './envUtils';
import { customMergeDeep, fromEntries, getDecodedUrlSlugs } from './gen';
import { getUserProfileType } from './stateUtils';
import { replaceNotAlphaNumbericWithHyphen } from './stringUtils';
import { validateDate, validateTime } from './validationUtils';

export const getWebPathString = str =>
	str && replaceNotAlphaNumbericWithHyphen(str.toLowerCase());

export const getSEOLanguageLabel = lang => {
	const langInLowerCase = lang.toLowerCase();
	if (/zh[-_]hans/.test(langInLowerCase)) return 'zh-Hans';
	if (/zh[-_]hant/.test(langInLowerCase)) return 'zh-Hant';

	return langInLowerCase;
};

export const getApiString = str => (str || '').toUpperCase().replace(/-/g, '_');

/**
 * Returns internal host for server-side calls, else the public endpoint
 * Uses environment variables API_HOST_INTERNAL,
 *
 * @returns string - The api server location
 */
export const getApiBaseUrl = () => {
	if (isServer()) {
		return process.env.NEXT_PUBLIC_API_BASE_URL_INTERNAL;
	}
	return ''; // i.e use Relative URL, cookies will be attached correctly in this case for WL.
};

export const getApiCDNBaseUrl = ({ state = {} }) => {
	if (getUserProfileType(state) === UserProfileTypes.DISTRIBUTION_PARTNER) {
		return getApiBaseUrl();
	}
	return process.env.NEXT_PUBLIC_API_CDN_BASE_URL;
};

/**
 *
 * @returns string - The base URL of the server
 */
export const getBaseUrl = () => process.env.NEXT_PUBLIC_BASE_URL;

export const getBaseHost = () => process.env.NEXT_PUBLIC_BASE_HOST;

export const getCategoryParams = category => {
	const { id, tags } = category;
	const tagsJoined = tags.join(',');
	return `tags=${tagsJoined}&categoryId=${id}`;
};

export const getQueryObject = location => queryParser.parse(location.search);

export const getQueryObjectFromUrl = url => {
	if (!url || !url.includes('?')) return {};
	const queryString = url.slice(url.indexOf('?') + 1);
	return queryParser.parse(queryString) || {};
};

export const getStringifiedQueryFromObject = (queryJson, options) =>
	queryParser.stringify(queryJson, options);

export const getPathnameFromUrl = url => {
	if (!url) return '';
	if (url.includes('?')) return url.slice(0, url.indexOf('?'));
	return url;
};

export const getMergedQueryParams = (location, queryParamsMap) => {
	const queryObject = customMergeDeep(
		getQueryObject(location),
		queryParamsMap,
	);
	return getStringifiedQueryFromObject(queryObject);
};

export const getBookingLandingStageUrl = url => {
	const bookingUrl = url.replace('/tour/', '/book/');
	const { SELECT } = PRODUCT_BOOKING_STAGE;
	const pathname = getPathnameFromUrl(bookingUrl);
	const query = getQueryObjectFromUrl(bookingUrl);
	const selectPageQuery = Object.assign({}, query, { stage: SELECT });
	return `${pathname}?${getStringifiedQueryFromObject(selectPageQuery)}`;
};

export const isQueryValid = (query, queryParam) =>
	query && query[queryParam] && !Array.isArray(query[queryParam]);

export const getCurrencyFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.CURRENCY_CODE)
		? query[QUERY_PARAM.CURRENCY_CODE].toUpperCase()
		: null;
};

export const getLanguageFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.LANGUAGE_CODE)
		? query[QUERY_PARAM.LANGUAGE_CODE].toLowerCase()
		: null;
};

export const getDateFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.DATE) &&
		validateDate(query[QUERY_PARAM.DATE])
		? query[QUERY_PARAM.DATE]
		: null;
};

export const getTimeFromUrl = location => {
	const query = getQueryObject(location);
	if (isQueryValid(query, QUERY_PARAM.TIME)) {
		const time = query[QUERY_PARAM.TIME];
		if (time === FLEXIBLE_START_TIME) {
			return time;
		} else if (validateTime(time)) {
			return formatToInventoryTime(time);
		}
	}
	return null;
};

export const getTourFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.TOUR_ID)
		? query[QUERY_PARAM.TOUR_ID]
		: null;
};

export const getVariantFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.VARIANT_ID)
		? query[QUERY_PARAM.VARIANT_ID]
		: null;
};

export const getPaxFromUrl = location => {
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
					paramValue,
				]),
		);
	}
	return null;
};

export const getTourDateFromUrl = (location, tourId) => {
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

export const getTourTimeFromUrl = (location, tourId) => {
	const query = getQueryObject(location);
	const queryParam = `${QUERY_PARAM.TIME}.${tourId}`;
	if (isQueryValid(query, queryParam)) {
		const time = query[queryParam];
		if (time === FLEXIBLE_START_TIME) {
			return time;
		} else if (validateTime(time)) {
			return formatToInventoryTime(time);
		}
	}
	return null;
};

export const getTourPaxFromUrl = (location, tourId) => {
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
					paramValue,
				]),
		);
	}
	return null;
};

export const getSourceFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.SOURCE)
		? query[QUERY_PARAM.SOURCE]
		: '';
};

export const getInstantCheckoutFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.INSTANT_CHECKOUT)
		? query[QUERY_PARAM.INSTANT_CHECKOUT]
		: '';
};

export const getSourcePiidFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.SOURCE_PIID)
		? query[QUERY_PARAM.SOURCE_PIID]
		: null;
};

export const getCouponCodeFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.COUPON_CODE)
		? query[QUERY_PARAM.COUPON_CODE]
		: null;
};

export const getConversionTrackingParameterFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.TRACK_CONVERSION)
		? query[QUERY_PARAM.TRACK_CONVERSION]
		: null;
};

export const getQueryFromURLByName = (location, queryParam) => {
	const query = getQueryObject(location);
	return isQueryValid(query, queryParam) ? query[queryParam] : null;
};

export const getSelectorModalFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.SELECTOR)
		? query[QUERY_PARAM.SELECTOR]
		: null;
};

export const getCreditCashbackFlagFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.CREDIT_CASHBACK)
		? query[QUERY_PARAM.CREDIT_CASHBACK]
		: null;
};

export const getRetainParameterFromUrl = location => {
	const query = getQueryObject(location);
	return isQueryValid(query, QUERY_PARAM.RETAIN)
		? query[QUERY_PARAM.RETAIN]
		: null;
};

export const getSanitizedPaxQuery = people => {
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

export const getSanitizedTourPaxQuery = (people, tourId) => {
	if (hasValidPax(people)) {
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

export const getFilters = location => {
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

export const removeKeysBasedOnConstant = (query, constant) => {
	const newQuery = Object.assign({}, query);
	constant.forEach(key => {
		delete newQuery[key];
	});
	return newQuery;
};

export const keepKeysBasedOnConstant = (query, constant) => {
	const newQuery = {};
	constant.forEach(key => {
		if (query[key] !== undefined) newQuery[key] = query[key];
	});
	return newQuery;
};

export const getRewriteNormalisedHrefFromCurrentHref = href => {
	if (/tour\//.test(href)) return REWRITE_NORMALISED_HREF_MAP.EXPERIENCE_PAGE;

	if (/cities\//.test(href)) return REWRITE_NORMALISED_HREF_MAP.CITY_PAGE;

	if (/category\//.test(href))
		return REWRITE_NORMALISED_HREF_MAP.CATEGORY_PAGE;

	return href;
};

export const replacePageQuery = (query, refreshPage = true, options) => {
	const locationPathName = Router.asPath.split('?')[0];
	const locationHref = Router.pathname;
	if (refreshPage) {
		Router.replace(
			{
				pathname: locationHref,
				query,
			},
			{ pathname: locationPathName, query },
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

export const pushPageQuery = (query, refreshPage = true, options) => {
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
				newQuery,
			},
			{ pathname: locationPathName, newQuery },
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
	query,
	refreshPage = true,
	isNonBookingFlow = true,
) => {
	if (typeof window === 'undefined') return;

	const currentQuery = getQueryObjectFromUrl(
		typeof window !== 'undefined' ? window.location?.href : Router.asPath,
	);
	const date = read('dateQuery');
	const time = read('timeQuery');
	replacePageQuery(
		{
			...currentQuery,
			...query,
			...(isNonBookingFlow && date && { date }),
			...(isNonBookingFlow && time && { time }),
		},
		refreshPage,
	);
};

export const removePageQuery = queryParam => {
	const currentQuery = getQueryObjectFromUrl(
		typeof window !== 'undefined' ? window.location?.href : Router.asPath,
	);
	const newQuery = fromEntries(
		Object.entries(currentQuery).filter(([param]) => param !== queryParam),
	);
	replacePageQuery({ ...newQuery }, false);
};

export const saveAffiliateParamsToCookies = () => {
	const queryParams = getQueryObjectFromUrl(Router.asPath);
	const affiliatePublicKey = queryParams[QUERY_PARAM.AFFILIATE_CODE];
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

	// Set cookies when affiliate cookie is not present
	if (affiliatePublicKey && !affiliateCookie) {
		setCookie(null, COOKIE.AFFILIATE_CODE, affiliatePublicKey, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});
		setCookie(null, COOKIE.AFFILIATE_UTM_INFO, affiliateUtmInfo, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});

		if (travelPayoutsSubID && !travelPayoutsSubIDCookie) {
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
		setCookie(null, COOKIE.IMPACT_CLICK_ID, impactClickId, {
			maxAge: affiliateCookieExpirationTime,
			path: '/',
		});
	}
};

export const removeMultiplePageQueries = (queryParams = []) => {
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
export const doesCurrentRouteIncludeString = (stringToCheck, location) => {
	if (!location) {
		return false;
	}
	const { asPath } = location;
	return asPath?.includes(stringToCheck);
};

/**
 * Checks if location href contains a category
 * @param stringToCheck
 * @param location
 * @return {boolean|*}
 */
export const doesURIIncludeString = (stringToCheck, location) => {
	if (!location) {
		return false;
	}
	const { href } = location;
	return href.includes(stringToCheck);
};

export const doesStringMatchQueryParameters = (stringToCheck, location) => {
	if (!location) {
		return false;
	}
	const { query } = location;
	return query && Object.keys(query).includes(stringToCheck);
};

export const getHostName = url => {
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

export const replaceTestingEnvURLwithProductionURL = url => {
	const hostName = getHostName(url);
	if (hostName) {
		return url.replace(hostName, 'headout.com');
	}
	return url;
};

export const isNumericProductId = id => !isNaN(id);

export const constructCityURL = ({
	currentCityCode,
	citiesMap,
	lang = 'en',
}) => {
	const apiLang = getApiString(lang);

	if (currentCityCode) {
		return getDecodedUrlSlugs(citiesMap?.[currentCityCode]?.urlSlugs)?.[
			apiLang
		];
	}
	return '/';
};

export const getLocationObjectFromRouter = (query, pathname, asPath) => ({
	query,
	pathname,
	search: asPath.indexOf('?') !== -1 ? `?${asPath.split('?')[1]}` : '',
	asPath,
	href: asPath.indexOf('?') === -1 ? asPath : `${asPath.split('?')[0]}`,
});

export const getCurrentUrl = req =>
	req && `${req.protocol}://${req.headers.host}${req.originalUrl}`;

export const getErrorMessageFromUrl = location => {
	const queryObject = getQueryObjectFromUrl(
		decodeURIComponent(location.search),
	);
	return queryObject && queryObject.errorMessage
		? queryObject.errorMessage
		: null;
};

export const getURLLanguagePrefix = language =>
	language && language !== 'en' ? `/${language}` : '';

export const addFilterAndSortingKeys = query => {
	const newQuery = {};
	FILTER_SORT_AND_OFFSET_KEYS.forEach(key => {
		if (query[key]) newQuery[key] = query[key];
	});
	return newQuery;
};

export const getUrlWithBase = url => `${getBaseUrl()}${url}`;

export const isHomePageUrl = pathname =>
	pathname === '/' || pathname === '/[lang]';

export const isCollectionUrl = pathname =>
	pathname === '/[lang]/collection/[id]';

export const isSubCategoryUrl = pathname =>
	pathname === '/[lang]/subcategory/[id]';

export const isCategoryUrl = pathname => pathname === '/[lang]/category/[id]';

export const isListPageUrl = pathname =>
	isCategoryUrl(pathname) ||
	isSubCategoryUrl(pathname) ||
	isCollectionUrl(pathname);

export const isCityPageUrl = pathname => pathname === '/[lang]/cities/[city]';

export const isExperiencePageUrl = pathname => pathname === '/[lang]/tour/[id]';

export const getWhitelistedCanonicalQueryParams = queryStr => {
	try {
		const queryObject = new URLSearchParams(queryStr);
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

export const getLowerCaseLangCodes = code =>
	code?.map(lang => lang.toLowerCase());

export const addQueryParamsToUrl = (url, params) => {
	if (url) {
		const searchParamsObject = new URLSearchParams(url.split('?')[1] ?? '');
		if (Object.keys(params).length > 0) {
			for (const property in params) {
				const key = property;
				const value = params[property];
				searchParamsObject.set(key, value);
			}
		}
		return `${url}?${searchParamsObject.toString()}`;
	}
};

export const isHelpPage = location =>
	doesCurrentRouteIncludeString('/help', location);

export const getSearchPageUrl = lang =>
	`${lang ? `/${lang}/search` : `/search`}`;

export const checkRouteMatch = (routeToCheck, location) => {
	const { asPath, pathname } = location;

	return asPath?.includes(routeToCheck) || pathname?.includes(routeToCheck);
};
