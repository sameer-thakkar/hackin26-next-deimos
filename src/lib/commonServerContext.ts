import type { GetServerSidePropsContext } from 'next';
import cookie from 'nookies';
import type { Store } from 'redux';

import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

import { getAndSetExperimentsFromHeaders } from 'Hooks/useGetSetExperiment';
import {
	getCommonData,
	initializeServerRequestContext,
} from 'Utils/app/serverBootstrap/dataloaders';
import {
	syncSandboxIdCookie,
	syncTtdPromoState,
} from 'Utils/app/serverBootstrap/promo';
import { handleAffiliateRedirect } from 'Utils/app/serverBootstrap/redirects';
import {
	getActiveLanguageCodeFromPathname,
	getFirstValidLocale,
} from 'Utils/localizationUtils';
import PlatformUtils from 'Utils/platformUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { startServerSpan, traceSync } from 'Utils/serverTrace';
import { getCurrentPage } from 'Utils/stateUtils';
import {
	getApiCDNBaseUrlV2,
	getLocationObjectFromRouter,
	getPublicHostFromHeaders,
} from 'Utils/urlUtils';
import {
	loadCommonMessages,
	loadMessagesWithNamespaces,
	normalizeBundledLangKey,
} from 'I18n/loadMessages';
import type { TIntlMessages } from 'I18n/types';

import { changeLanguage } from 'Actions/language';
import { setCurrentRequestPath } from 'Actions/serverStatus';

import {
	ACTIVE_LANGUAGE_CODES,
	COOKIE,
	DEFAULT_LANG,
	PAGE_TYPE,
} from 'Constants/constants';

import type {
	TCommonServerProps,
	TLoadCommonDataOptions,
	TServerRequestContext,
} from './commonServerContext/types';
import { createServerZustandStore } from './createServerZustandStore';

export const getAppCommonPageProps = (common: TCommonServerProps) => {
	return traceSync('serialize_app_common_page_props', () => ({
		zStore: common.zStore.serialize(),
		// Keep this key aligned with next-intl's `messages` prop name.
		messages: common.messages,
		isCookieBannerShown: common.isCookieBannerShown,
		lang: common.lang,
		isBot: common.isBot,
		host: common.host,
		deviceType: common.deviceType,
		clientCookies: common.clientCookies,
		initialQuery: common.initialQuery,
	})) as {
		zStore: ReturnType<
			ReturnType<typeof createServerZustandStore>['serialize']
		>;
		messages: TIntlMessages;
		isCookieBannerShown: boolean;
		lang: TSupportedLanguageCode;
		isBot: boolean;
		host: string;
		deviceType: string;
		clientCookies: Record<string, string>;
		initialQuery: Record<string, string | string[] | undefined>;
	};
};

export const getSafeClientCookies = (cookies: Record<string, string>) => {
	return Object.fromEntries(
		Object.entries(cookies ?? {}).filter(([key]) =>
			[
				COOKIE.CURRENT_CURRENCY,
				COOKIE.CONTENT_LANG,
				COOKIE.CURRENT_CITY_CODE,
			].includes(key as any),
		),
	);
};

const getClientInitialQuery = (
	query: Record<string, string | string[] | undefined>,
) => {
	const { isRWFallbackLang: _isRWFallbackLang, ...clientQuery } = query;
	return clientQuery;
};

const getNormalizedOriginalPath = (
	originalPath: string,
	isNextDataRequest: boolean,
) => {
	if (!originalPath || !isNextDataRequest) {
		return originalPath;
	}

	const [pathname, search = ''] = originalPath.split('?');
	const nextDataMatch = pathname.match(/^\/_next\/data\/[^/]+(\/.*)\.json$/);

	if (!nextDataMatch) {
		return originalPath;
	}

	let routePath = nextDataMatch[1] || '/';
	if (routePath === '/index') {
		routePath = '/';
	} else if (routePath.endsWith('/index')) {
		routePath = routePath.slice(0, -'/index'.length) || '/';
	}

	if (!routePath.endsWith('/')) {
		routePath = `${routePath}/`;
	}

	return search ? `${routePath}?${search}` : routePath;
};

const escapeRegExp = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const removeLeadingPathSegment = (asPath: string, segment: string) => {
	const pathWithoutSegment =
		asPath.replace(
			new RegExp(`^/${escapeRegExp(segment)}(?=/|\\?|$)`, 'i'),
			'',
		) || '/';

	return pathWithoutSegment.startsWith('?')
		? `/${pathWithoutSegment}`
		: pathWithoutSegment;
};

const getInvalidRouteLanguageRedirect = ({
	asPath,
	cookieLang,
	pathname,
	queryLang,
}: {
	asPath: string;
	cookieLang?: string;
	pathname: string;
	queryLang?: string;
}) => {
	if (!queryLang || ACTIVE_LANGUAGE_CODES.includes(queryLang)) {
		return null;
	}

	const firstPathSegment = pathname.split('/').filter(Boolean)[0];
	if (firstPathSegment?.toLowerCase() !== queryLang) {
		return null;
	}

	const normalizedCookieLang = cookieLang?.toLowerCase();
	const fallbackLang =
		normalizedCookieLang &&
		ACTIVE_LANGUAGE_CODES.includes(normalizedCookieLang)
			? normalizedCookieLang
			: DEFAULT_LANG;
	const pathWithoutInvalidLang = removeLeadingPathSegment(asPath, queryLang);
	const destination =
		fallbackLang === DEFAULT_LANG
			? pathWithoutInvalidLang
			: `/${fallbackLang}${pathWithoutInvalidLang}`;

	return {
		destination,
		lang: fallbackLang,
	};
};

/**
 * Synchronous bootstrap: cookies, locale, Zustand store, sync Redux promo helpers.
 * Does not perform network I/O.
 */
export const initServerContext = (
	ctx: GetServerSidePropsContext,
	store: Store,
): TServerRequestContext => {
	const { req, query, resolvedUrl } = ctx;
	// Use the original browser URL (set by middleware) so that slug
	// comparisons work correctly for requests coming through Next.js
	// rewrites. `resolvedUrl` contains the rewritten internal path
	// (e.g. `/en/cities/paris`) which differs from the SEO slug.
	const isNextDataRequest = Boolean(req.headers['x-nextjs-data']);
	const originalPath = getNormalizedOriginalPath(
		(req.headers['x-original-path'] as string) || '',
		isNextDataRequest,
	);
	const asPath = originalPath || resolvedUrl;
	const pathname = asPath.split('?')[0] || '/';
	const cookies = cookie.get(ctx);
	const location = {
		...getLocationObjectFromRouter(query, pathname, asPath),
		route: pathname,
		basePath: '',
		isLocaleDomain: false,
	};
	const cookieLang = cookies?.[COOKIE.CONTENT_LANG];
	const queryLangRaw =
		typeof query.lang === 'string'
			? query.lang.toLowerCase()
			: Array.isArray(query.lang)
			? query.lang[0]?.toLowerCase()
			: undefined;
	const paramLang =
		(queryLangRaw && queryLangRaw.length > 0 ? queryLangRaw : undefined) ??
		getActiveLanguageCodeFromPathname(pathname);
	const invalidRouteLanguageRedirect = getInvalidRouteLanguageRedirect({
		asPath,
		cookieLang,
		pathname,
		queryLang: queryLangRaw,
	});
	const isRewriteFallbackLang = Boolean(query.isRWFallbackLang);
	const isAffiliateTraffic = !!query.affiliate_code;
	const cookieHSID = cookies?.[COOKIE.SANDBOX_ID];
	const host = getPublicHostFromHeaders(req?.headers);
	const userAgent = req?.headers?.['user-agent'] ?? '';
	const isUABot = req?.headers?.['x-bot'] === 'true';
	const deviceType = PlatformUtils.cdnDetectDevice(req);
	const zStore = createServerZustandStore();
	const redirect = invalidRouteLanguageRedirect
		? {
				destination: invalidRouteLanguageRedirect.destination,
				statusCode: 302,
		  }
		: undefined;
	const lang = (
		invalidRouteLanguageRedirect
			? invalidRouteLanguageRedirect.lang
			: getFirstValidLocale([
					paramLang || '',
					cookieLang || '',
					DEFAULT_LANG,
			  ])
	) as TSupportedLanguageCode;

	if (invalidRouteLanguageRedirect) {
		redirectTo(ctx.res, invalidRouteLanguageRedirect.destination);
		return {
			ctx,
			req,
			query,
			resolvedUrl,
			asPath,
			pathname,
			cookies,
			location,
			cookieLang,
			paramLang,
			isRewriteFallbackLang,
			isAffiliateTraffic,
			cookieHSID,
			host,
			userAgent,
			isUABot,
			deviceType,
			lang,
			zStore,
			redirect,
			messages: null,
		};
	}

	// Keep SSR experiment state and request-path based API routing aligned with
	// the latest main-branch behavior, but do it in the migrated server bootstrap
	// instead of the legacy _app getInitialProps flow.
	getAndSetExperimentsFromHeaders({
		headers: req?.headers as Record<string, unknown>,
		dispatch: store.dispatch,
	});
	store.dispatch(setCurrentRequestPath(pathname));
	zStore
		.getState()
		.setSsrApiBaseUrl?.(
			getApiCDNBaseUrlV2({ state: store.getState() }) ?? '',
		);

	// Seed Redux language synchronously so page-level thunks dispatched in
	// parallel with loadCommonData read the resolved request locale instead of
	// the reducer's default ('en'). Use the same normalized key that
	// loadCommonData re-dispatches with, so the value never flips mid-request
	// for aliasable codes (e.g. zh-tw → zh-hant).
	const initialLangCode = normalizeBundledLangKey(lang);
	if (store.getState().languageStore?.code !== initialLangCode) {
		store.dispatch(changeLanguage({ code: initialLangCode, context: ctx }));
	}

	syncSandboxIdCookie(store, cookieHSID);
	syncTtdPromoState({
		ctx,
		cookies,
		pathname,
		query,
		store,
	});

	return {
		ctx,
		req,
		query,
		resolvedUrl,
		asPath,
		pathname,
		cookies,
		location,
		cookieLang,
		paramLang,
		isRewriteFallbackLang,
		isAffiliateTraffic,
		cookieHSID,
		host,
		userAgent,
		isUABot,
		deviceType,
		lang,
		zStore,
		redirect,
		messages: null,
	};
};

/**
 * Async bootstrap: init cookies, parallel domain/currency/language/city loads, localization labels.
 * Await in parallel with page-specific fetches when those fetches do not depend on common Redux/Zustand state.
 */
export const loadCommonData = async (
	context: TServerRequestContext,
	store: Store,
	options?: TLoadCommonDataOptions,
): Promise<void> => {
	if (context.redirect) {
		return;
	}

	const {
		ctx,
		req,
		query,
		host,
		cookies,
		location,
		isAffiliateTraffic,
		isRewriteFallbackLang,
		paramLang,
		cookieLang,
		isUABot,
		userAgent,
		zStore,
		lang,
		pathname,
		resolvedUrl,
	} = context;

	const assignMessages = async () => {
		const messageLocale = normalizeBundledLangKey(lang);
		const span = startServerSpan('common_server_context.assign_messages', {
			'i18n.locale': messageLocale,
			'i18n.namespace_count':
				options?.includeOptionalNamespaces?.length ?? 0,
		});

		try {
			const translationMessages = options?.includeOptionalNamespaces
				?.length
				? await loadMessagesWithNamespaces({
						lang: messageLocale,
						includeOptionalNamespaces:
							options.includeOptionalNamespaces,
				  })
				: await loadCommonMessages({
						lang: messageLocale,
				  });
			context.messages = translationMessages;
		} catch (error) {
			span?.setTag?.('error', error);
			throw error;
		} finally {
			span?.finish?.();
		}
	};

	await initializeServerRequestContext({
		ctx,
		req,
		parentSpan: null,
		tracer: null,
	});

	await getCommonData({
		ctx,
		host,
		cookies,
		location,
		query,
		req,
		store,
		isAffiliateTraffic,
		isRewriteFallbackLang,
		paramLang,
		cookieLang,
		isUABot,
		assignMessages: async () => {
			if (!context.messages) {
				await assignMessages();
			}
		},
		parentSpan: null,
		tracer: null,
		userAgent,
		loaders: {
			loadCitiesByParams: zStore.getState().loadCitiesByParams,
			loadCityDetailById: zStore.getState().loadCityDetailById,
			changeCity: zStore.getState().changeCity,
		},
		skipCookieCityHydration: options?.skipCookieCityHydration,
	});

	const currentPage = getCurrentPage(store.getState());
	const tourOrCollectionPattern = /\/(?:tour|collection)\//;
	const shouldDeferAffiliateRedirect =
		currentPage === PAGE_TYPE.HOME &&
		(tourOrCollectionPattern.test(pathname) ||
			tourOrCollectionPattern.test(resolvedUrl));

	if (!shouldDeferAffiliateRedirect) {
		handleAffiliateRedirect({
			host,
			currentPage,
			query,
			res: ctx.res,
			state: store.getState(),
		});
	}

	const messageLocale = normalizeBundledLangKey(lang);
	const currentLangCode = store.getState().languageStore?.code;
	if (currentLangCode !== messageLocale) {
		store.dispatch(changeLanguage({ code: messageLocale, context: ctx }));
	}

	if (!context.messages) {
		await assignMessages();
	}
};

/**
 * Serialize Zustand and build the props object passed to pages. Call only after
 * loadCommonData (and any parallel page loaders that mutate zStore) have completed.
 */
export const getCommonProps = (
	context: TServerRequestContext,
): TCommonServerProps => {
	const { query, lang, host, isUABot, deviceType, zStore, asPath, pathname } =
		context;
	const translationMessages = context.messages ?? {};

	return {
		lang,
		host,
		deviceType,
		isBot: isUABot,
		messages: translationMessages,
		isCookieBannerShown: query.cookieBanner !== 'false',
		clientCookies: getSafeClientCookies(context.cookies),
		zStore,
		asPath,
		pathname,
		initialQuery: getClientInitialQuery(query),
	};
};
