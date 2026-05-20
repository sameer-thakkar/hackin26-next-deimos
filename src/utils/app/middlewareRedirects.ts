import {
	NON_WHITELABEL_HOST_MARKERS,
	NON_WHITELABEL_HOSTS,
} from 'Constants/hostAllowlist';
import {
	ACTIVE_LANGUAGE_CODES,
	BARCELONA_PASS_URL,
	BOOKING_FLOW_TOP_LEVEL_ROUTES,
	DEFAULT_LANGUAGE_CODE,
	LANGUAGE_COOKIE,
	LOCALE_INJECTION_EXEMPT_PATH_PREFIXES,
	QUERY_PARAM,
	SEO_INDEXABLE_LANGUAGE_CODES,
	TGID_INDEPENDENT_BOOKING_FLOW_STAGES,
} from 'Constants/middlewareConstants';

import type { TBrowserLanguageRedirectOptions, TRedirectResult } from './types';

const getPathSegments = (pathname: string) =>
	pathname.split('/').filter(Boolean);

const hasTrailingSlash = (pathname: string) =>
	pathname.length > 1 && pathname.endsWith('/');

const buildPathname = (
	segments: string[],
	shouldHaveTrailingSlash: boolean,
) => {
	if (!segments.length) {
		return '/';
	}

	const nextPathname = `/${segments.join('/')}`;
	return shouldHaveTrailingSlash ? `${nextPathname}/` : nextPathname;
};

const buildDestination = (pathname: string, searchParams?: URLSearchParams) => {
	const query = searchParams?.toString();

	return query ? `${pathname}?${query}` : pathname;
};

const normalizeLangCode = (langCode: string): string | null => {
	if (!langCode || typeof langCode !== 'string') {
		return null;
	}

	const normalized = langCode.toLowerCase().trim();
	if (normalized === 'zh-hans') {
		return normalized;
	}

	const match = normalized.match(/^([a-z]{2,3})/);
	return match ? match[1] : null;
};

const parseAcceptLanguageHeader = (acceptLanguageHeader: string): string[] => {
	if (
		!acceptLanguageHeader ||
		typeof acceptLanguageHeader !== 'string' ||
		acceptLanguageHeader.trim() === '*'
	) {
		return [];
	}

	return acceptLanguageHeader
		.split(',')
		.map(entry => entry.trim())
		.filter(Boolean)
		.map(entry => {
			const [langCode, qualityPart] = entry.split(';').map(s => s.trim());
			let quality = 1;

			if (qualityPart?.startsWith('q=')) {
				const qValue = parseFloat(qualityPart.substring(2));
				if (!isNaN(qValue)) {
					quality = qValue;
				}
			}

			return {
				code: langCode,
				quality,
			};
		})
		.sort((a, b) => b.quality - a.quality)
		.map(lang => normalizeLangCode(lang.code))
		.filter((code): code is string => !!code);
};

const getSupportedBrowserLanguage = (acceptLanguageHeader: string) => {
	const browserLanguages = parseAcceptLanguageHeader(acceptLanguageHeader);

	for (const browserLang of browserLanguages) {
		if (ACTIVE_LANGUAGE_CODES.includes(browserLang)) {
			return browserLang;
		}
	}

	return null;
};

const looksLikeLocaleSegment = (segment?: string) => {
	if (!segment) return false;

	return ACTIVE_LANGUAGE_CODES.includes(segment.toLowerCase());
};

// Next.js data requests hit middleware with the data-bundle pathname
// (e.g. `/_next/data/<buildId>/vatican-tickets-c-189.json`) rather than the
// user-visible page URL. Redirects built from that pathname would mangle the
// `_next/data/...` prefix and lose the slug context the rewrite uses to
// extract `:id`. Normalize to the underlying page path so language redirects
// (and their destinations) target the page route instead.
const DATA_URL_PREFIX_REGEX = /^\/_next\/data\/[^/]+/;

const isDataRequestPath = (pathname: string) =>
	pathname.startsWith('/_next/data/');

const getPagePathFromUrl = (pathname: string) => {
	if (!isDataRequestPath(pathname)) {
		return pathname;
	}

	const stripped = pathname
		.replace(DATA_URL_PREFIX_REGEX, '')
		.replace(/\.json$/, '');

	if (!stripped || stripped === '/') {
		return '/';
	}

	return stripped.endsWith('/') ? stripped : `${stripped}/`;
};

const LOCALE_INJECTION_EXEMPT_SEGMENT_SET = new Set<string>(
	LOCALE_INJECTION_EXEMPT_PATH_PREFIXES,
);

/**
 * True when the path targets an externally hosted marketing/CMS route that
 * must not receive an injected locale prefix (cookie, browser, or query).
 */
const isLocaleInjectionExemptPath = (pagePath: string): boolean => {
	const segments = getPathSegments(pagePath);
	if (!segments.length) {
		return false;
	}

	const lower = segments.map(s => s.toLowerCase());
	if (LOCALE_INJECTION_EXEMPT_SEGMENT_SET.has(lower[0])) {
		return true;
	}

	return (
		lower.length >= 2 &&
		ACTIVE_LANGUAGE_CODES.includes(lower[0]) &&
		LOCALE_INJECTION_EXEMPT_SEGMENT_SET.has(lower[1])
	);
};

const buildBrowserLanguageRedirectPath = ({
	supportedLang,
	asPath,
	isAffiliateTraffic,
	paramLang,
}: {
	supportedLang: string;
	asPath: string;
	isAffiliateTraffic: boolean;
	paramLang?: string;
}) => {
	if (!isAffiliateTraffic) {
		return `/${supportedLang}${asPath}`;
	}

	// Affiliate links can arrive with a partner-selected locale prefix, e.g.
	// `/fr/foo/?affiliate_code=...`. Treat that prefix as replaceable visitor
	// targeting, not as an explicit user choice. Browser `de` should become
	// `/de/foo/`; browser `en` should become `/foo/` because English is default.
	// Only strip when the segment is a real locale so collection slugs like
	// `/tour-name-c-238/` do not get truncated accidentally.
	const pathWithoutLang =
		paramLang && ACTIVE_LANGUAGE_CODES.includes(paramLang)
			? asPath.replace(`/${paramLang}/`, '/')
			: asPath;
	const localizedPath =
		supportedLang === DEFAULT_LANGUAGE_CODE
			? pathWithoutLang
			: `/${supportedLang}${pathWithoutLang}`;
	const [path, qs] = localizedPath.split('?');
	if (!qs) {
		return path;
	}

	const qsObj = new URLSearchParams(qs);
	if (qsObj.has(QUERY_PARAM.LANGUAGE_CODE)) {
		qsObj.set(QUERY_PARAM.LANGUAGE_CODE, supportedLang);
	}

	return `${path}?${qsObj.toString()}`;
};

export const getAmpRedirect = (url: URL): TRedirectResult | null => {
	// Match the legacy truthy query check, but remove the param robustly
	// to avoid redirecting to the same URL when amp is not the first key.
	if (!url.searchParams.get('amp')) {
		return null;
	}

	const searchParams = new URLSearchParams(url.searchParams);
	searchParams.delete('amp');

	return {
		destination: buildDestination(url.pathname, searchParams),
		permanent: true,
	};
};

export const getAudioGuideRedirect = (
	pathname: string,
): TRedirectResult | null => {
	if (!pathname.includes('/audio-guide/deeplink')) {
		return null;
	}

	return {
		destination: '/audio-guide',
		permanent: true,
	};
};

const hasCanonicalLangInPath = (
	languageFromUrl?: string,
	pathLocaleSegment?: string,
) => {
	return (
		!!languageFromUrl &&
		!!pathLocaleSegment &&
		ACTIVE_LANGUAGE_CODES.includes(pathLocaleSegment) &&
		languageFromUrl !== pathLocaleSegment &&
		ACTIVE_LANGUAGE_CODES.includes(languageFromUrl)
	);
};

export const getLanguageRedirect = (url: URL): TRedirectResult | null => {
	const pathname = getPagePathFromUrl(url.pathname);
	const pathnameHasTrailingSlash = hasTrailingSlash(pathname);
	const pathSegments = getPathSegments(pathname);
	const firstSegment = pathSegments[0];
	const paramLang = firstSegment?.toLowerCase();
	const languageFromUrl = url.searchParams
		.get(QUERY_PARAM.LANGUAGE_CODE)
		?.toLowerCase();
	const isAffiliateTraffic = url.searchParams.has(QUERY_PARAM.AFFILIATE_CODE);

	if (
		hasCanonicalLangInPath(languageFromUrl, paramLang) &&
		!isAffiliateTraffic
	) {
		if (isLocaleInjectionExemptPath(pathname)) {
			return null;
		}
		const canonicalLanguage = languageFromUrl as string;
		const nextSegments = [canonicalLanguage, ...pathSegments.slice(1)];
		const searchParams = new URLSearchParams(url.searchParams);
		searchParams.delete(QUERY_PARAM.LANGUAGE_CODE);

		return {
			destination: buildDestination(
				buildPathname(nextSegments, pathnameHasTrailingSlash),
				searchParams,
			),
			permanent: false,
		};
	}

	if (
		!firstSegment ||
		!paramLang ||
		!ACTIVE_LANGUAGE_CODES.includes(paramLang)
	) {
		return null;
	}

	if (firstSegment !== paramLang) {
		const nextSegments = [paramLang, ...pathSegments.slice(1)];
		return {
			destination: buildDestination(
				buildPathname(nextSegments, pathnameHasTrailingSlash),
				url.searchParams,
			),
			permanent: false,
		};
	}

	if (paramLang === 'en' && !pathname.includes('/voucher')) {
		return {
			destination: buildDestination(
				buildPathname(pathSegments.slice(1), pathnameHasTrailingSlash),
				url.searchParams,
			),
			permanent: false,
		};
	}

	if (
		pathname.includes('/voucher') &&
		!SEO_INDEXABLE_LANGUAGE_CODES.includes(paramLang)
	) {
		const nextSegments = ['en', ...pathSegments.slice(1)];
		return {
			destination: buildDestination(
				buildPathname(nextSegments, pathnameHasTrailingSlash),
				url.searchParams,
			),
			permanent: false,
		};
	}

	return null;
};

export const getCookieLanguageRedirect = (
	url: URL,
	options?: TBrowserLanguageRedirectOptions,
): TRedirectResult | null => {
	const { cookieLang, isUABot = false } = options ?? {};

	if (!cookieLang || isUABot) {
		return null;
	}

	const pagePath = getPagePathFromUrl(url.pathname);

	if (isLocaleInjectionExemptPath(pagePath)) {
		return null;
	}

	const pathSegments = getPathSegments(pagePath);
	const firstSegment = pathSegments[0];
	const isAffiliateTraffic = url.searchParams.has(QUERY_PARAM.AFFILIATE_CODE);
	const isConfirmedLocale =
		firstSegment &&
		ACTIVE_LANGUAGE_CODES.includes(firstSegment.toLowerCase());
	const affiliatePathLang =
		isAffiliateTraffic && isConfirmedLocale
			? firstSegment.toLowerCase()
			: null;
	// For normal traffic, `/fr/foo/` is an explicit locale and the cookie should
	// not override it. For affiliate traffic, `/fr/foo/?affiliate_code=...` may
	// have been supplied by the partner, so the visitor's `content_lang` cookie
	// still wins over that prefix.
	const hasExplicitLangInUrl =
		looksLikeLocaleSegment(firstSegment) && !isAffiliateTraffic;

	if (hasExplicitLangInUrl) {
		return null;
	}

	const normalizedCookieLang = cookieLang.toLowerCase();
	// When the cookie replaces an affiliate prefix, remove the old prefix before
	// adding the cookie language. Example: cookie `de` + `/fr/foo/` -> `/de/foo/`,
	// never `/de/fr/foo/`.
	const redirectPath =
		affiliatePathLang && affiliatePathLang !== normalizedCookieLang
			? buildPathname(pathSegments.slice(1), hasTrailingSlash(pagePath))
			: pagePath;

	if (!ACTIVE_LANGUAGE_CODES.includes(normalizedCookieLang)) {
		return null;
	}

	if (normalizedCookieLang === DEFAULT_LANGUAGE_CODE) {
		if (!affiliatePathLang || affiliatePathLang === DEFAULT_LANGUAGE_CODE) {
			return null;
		}

		// English is represented by the unprefixed canonical path, so cookie `en`
		// strips a partner-supplied `/fr/` prefix instead of redirecting to `/en/`.
		return {
			destination: `${redirectPath}${url.search}`,
			permanent: false,
		};
	}

	if (affiliatePathLang === normalizedCookieLang) {
		return null;
	}

	return {
		destination: `/${normalizedCookieLang}${redirectPath}${url.search}`,
		permanent: false,
	};
};

export const getBrowserLanguageRedirect = (
	url: URL,
	options?: TBrowserLanguageRedirectOptions,
): TRedirectResult | null => {
	const { acceptLanguageHeader, cookieLang, isUABot = false } = options ?? {};
	const pagePath = getPagePathFromUrl(url.pathname);

	if (isLocaleInjectionExemptPath(pagePath)) {
		return null;
	}

	const pathSegments = getPathSegments(pagePath);
	const firstSegment = pathSegments[0];
	const paramLang = firstSegment?.toLowerCase();
	const isAffiliateTraffic = url.searchParams.has(QUERY_PARAM.AFFILIATE_CODE);
	const hasExplicitLangInUrl =
		looksLikeLocaleSegment(firstSegment) && !isAffiliateTraffic;
	const eligibleForBrowserLangDetection =
		!isUABot && !hasExplicitLangInUrl && !cookieLang;

	if (!acceptLanguageHeader || !eligibleForBrowserLangDetection) {
		return null;
	}

	const supportedLang = getSupportedBrowserLanguage(acceptLanguageHeader);
	const isNonDefaultLang = supportedLang !== DEFAULT_LANGUAGE_CODE;
	const isAffiliateWithForcedLang =
		isAffiliateTraffic &&
		looksLikeLocaleSegment(firstSegment) &&
		ACTIVE_LANGUAGE_CODES.includes(paramLang);
	const shouldRedirectToSupportedLang =
		supportedLang &&
		(isNonDefaultLang || isAffiliateWithForcedLang) &&
		!pagePath.includes(`/${supportedLang}/`);

	if (!shouldRedirectToSupportedLang) {
		return null;
	}

	return {
		destination: buildBrowserLanguageRedirectPath({
			supportedLang,
			asPath: `${pagePath}${url.search}`,
			isAffiliateTraffic,
			paramLang,
		}),
		permanent: false,
	};
};

const isWhitelabelHost = (host: string) => {
	if (NON_WHITELABEL_HOST_MARKERS.some(marker => host.includes(marker))) {
		return false;
	}

	return !NON_WHITELABEL_HOSTS.includes(
		host as (typeof NON_WHITELABEL_HOSTS)[number],
	);
};

export const getWhitelabelRedirect = (
	host: string,
	pathname: string,
): TRedirectResult | null => {
	if (!isWhitelabelHost(host)) {
		return null;
	}

	if (
		BOOKING_FLOW_TOP_LEVEL_ROUTES.some(route =>
			pathname.includes(`/${route}/`),
		) ||
		TGID_INDEPENDENT_BOOKING_FLOW_STAGES.some(route =>
			pathname.includes(`/${route}`),
		)
	) {
		return null;
	}

	if (host.startsWith('book.')) {
		return {
			destination: `https://${host.replace('book.', 'www.')}`,
			permanent: false,
		};
	}

	if (host.startsWith('barcelonapass.')) {
		return {
			destination: BARCELONA_PASS_URL,
			permanent: false,
		};
	}

	return null;
};

export const getMiddlewareRedirect = (
	url: URL,
	host: string,
	options?: TBrowserLanguageRedirectOptions,
) =>
	getAmpRedirect(url) ||
	getAudioGuideRedirect(url.pathname) ||
	getLanguageRedirect(url) ||
	getCookieLanguageRedirect(url, options) ||
	getBrowserLanguageRedirect(url, options) ||
	getWhitelabelRedirect(host, url.pathname);

export { LANGUAGE_COOKIE };
