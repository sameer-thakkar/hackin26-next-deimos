import { COOKIE } from 'Constants/constants';

import {
	getCommonProps,
	getSafeClientCookies,
	initServerContext,
	loadCommonData,
} from './commonServerContext';

const mockGet = jest.fn();
const mockGetCommonData = jest.fn();
const mockInitializeServerRequestContext = jest.fn();
const mockSyncSandboxIdCookie = jest.fn();
const mockSyncTtdPromoState = jest.fn();
const mockCdnDetectDevice = jest.fn(() => 'mobile');
const mockLoadCommonMessages = jest.fn(async () => ({ hello: 'json-world' }));
const mockLoadMessagesWithNamespaces = jest.fn(async () => ({
	hello: 'json-world',
	TERMS_OF_USE_CONTENT: { title: 'Terms' },
}));
const mockNormalizeBundledLangKey = jest.fn((lang: string) => lang);
const mockGetFirstValidLocale = jest.fn(() => 'fr');
const mockCreateServerZustandStore = jest.fn(() => ({
	getState: () => ({
		loadCitiesByParams: jest.fn(),
		loadCityDetailById: jest.fn(),
		changeCity: jest.fn(),
	}),
	serialize: jest.fn(() => ({ cityMap: {} })),
}));

jest.mock('nookies', () => ({
	get: (...args: any[]) => (mockGet as any)(...args),
	set: jest.fn(),
}));

jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	default: {
		cdnDetectDevice: (...args: any[]) =>
			(mockCdnDetectDevice as any)(...args),
	},
}));

jest.mock('Utils/localizationUtils', () => {
	const actual = jest.requireActual('Utils/localizationUtils') as Record<
		string,
		unknown
	>;

	return {
		...actual,
		getFirstValidLocale: (...args: unknown[]) =>
			(mockGetFirstValidLocale as (...a: unknown[]) => unknown)(...args),
	};
});

jest.mock('I18n/loadMessages', () => ({
	loadCommonMessages: (...args: any[]) =>
		(mockLoadCommonMessages as any)(...args),
	loadMessagesWithNamespaces: (...args: any[]) =>
		(mockLoadMessagesWithNamespaces as any)(...args),
	normalizeBundledLangKey: (...args: any[]) =>
		(mockNormalizeBundledLangKey as any)(...args),
}));

jest.mock('Utils/app/serverBootstrap/dataloaders', () => ({
	getCommonData: (...args: any[]) => (mockGetCommonData as any)(...args),
	initializeServerRequestContext: (...args: any[]) =>
		(mockInitializeServerRequestContext as any)(...args),
}));

jest.mock('Utils/app/serverBootstrap/promo', () => ({
	syncSandboxIdCookie: (...args: any[]) =>
		(mockSyncSandboxIdCookie as any)(...args),
	syncTtdPromoState: (...args: any[]) =>
		(mockSyncTtdPromoState as any)(...args),
}));

jest.mock('./createServerZustandStore', () => ({
	createServerZustandStore: (...args: any[]) =>
		(mockCreateServerZustandStore as any)(...args),
}));

describe('getSafeClientCookies', () => {
	it('keeps only safe client-facing cookie values', () => {
		const result = getSafeClientCookies({
			[COOKIE.CURRENT_CURRENCY]: 'USD',
			[COOKIE.CONTENT_LANG]: 'en',
			[COOKIE.CURRENT_CITY_CODE]: 'paris',
			[COOKIE.SANDBOX_ID]: 'hidden',
		});

		expect(result).toEqual({
			[COOKIE.CURRENT_CURRENCY]: 'USD',
			[COOKIE.CONTENT_LANG]: 'en',
			[COOKIE.CURRENT_CITY_CODE]: 'paris',
		});
	});
});

describe('commonServerContext', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockCdnDetectDevice.mockReturnValue('mobile');
		mockLoadCommonMessages.mockResolvedValue({ hello: 'json-world' });
		mockLoadMessagesWithNamespaces.mockResolvedValue({
			hello: 'json-world',
			TERMS_OF_USE_CONTENT: { title: 'Terms' },
		});
		mockNormalizeBundledLangKey.mockImplementation((lang: string) => lang);
		mockGetFirstValidLocale.mockReturnValue('fr');
	});

	it('builds common props and skips browser-language redirect in shared bootstrap', async () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'fr',
			[COOKIE.CURRENT_CURRENCY]: 'EUR',
			[COOKIE.CURRENT_CITY_CODE]: 'paris',
			[COOKIE.SANDBOX_ID]: 'hsid-test',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'en' },
			})),
		} as any;
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
					'x-bot': 'false',
				},
			},
			query: {
				lang: 'fr',
				cookieBanner: 'false',
				isRWFallbackLang: 'true',
			},
			resolvedUrl: '/fr/terms-of-use/',
		} as any;

		const context = initServerContext(ctx, store);
		await loadCommonData(context, store);
		const result = getCommonProps(context);

		expect(mockGetCommonData).toHaveBeenCalled();
		expect(result).toEqual(
			expect.objectContaining({
				lang: 'fr',
				host: 'www.headout.com',
				deviceType: 'mobile',
				isBot: false,
				isCookieBannerShown: false,
				clientCookies: {
					[COOKIE.CONTENT_LANG]: 'fr',
					[COOKIE.CURRENT_CURRENCY]: 'EUR',
					[COOKIE.CURRENT_CITY_CODE]: 'paris',
				},
				asPath: '/fr/terms-of-use/',
				pathname: '/fr/terms-of-use/',
				initialQuery: {
					lang: 'fr',
					cookieBanner: 'false',
				},
				messages: { hello: 'json-world' },
			}),
		);
		expect(mockLoadCommonMessages).toHaveBeenCalledWith({ lang: 'fr' });
		expect(store.dispatch).toHaveBeenCalledWith(
			expect.objectContaining({
				type: expect.any(String),
				code: 'fr',
			}),
		);
		expect(result.zStore.serialize()).toEqual({ cityMap: {} });
	});

	it('loads requested optional message namespaces during common bootstrap', async () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'fr',
			[COOKIE.CURRENT_CURRENCY]: 'EUR',
			[COOKIE.CURRENT_CITY_CODE]: 'paris',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'fr' },
			})),
		} as any;
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
				},
			},
			query: {
				lang: 'fr',
			},
			resolvedUrl: '/fr/terms-of-use/',
		} as any;

		const context = initServerContext(ctx, store);
		await loadCommonData(context, store, {
			includeOptionalNamespaces: ['TERMS_OF_USE_CONTENT'],
		});
		const result = getCommonProps(context);

		expect(mockLoadCommonMessages).not.toHaveBeenCalled();
		expect(mockLoadMessagesWithNamespaces).toHaveBeenCalledWith({
			lang: 'fr',
			includeOptionalNamespaces: ['TERMS_OF_USE_CONTENT'],
		});
		expect(result.messages).toEqual({
			hello: 'json-world',
			TERMS_OF_USE_CONTENT: { title: 'Terms' },
		});
	});

	it('redirects invalid route language params to the content language after middleware', async () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'de',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'en' },
			})),
		} as any;
		const res = {
			end: jest.fn(),
			setHeader: jest.fn(),
			statusCode: 200,
		};
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
				},
			},
			query: {
				lang: 'xx',
			},
			res,
			resolvedUrl: '/xx/things-to-do-city-dubai',
		} as any;

		const context = initServerContext(ctx, store);

		expect(context.lang).toBe('de');
		expect(context.redirect).toEqual({
			destination: '/de/things-to-do-city-dubai',
			statusCode: 302,
		});
		expect(res.statusCode).toBe(302);
		expect(res.setHeader).toHaveBeenCalledWith(
			'Location',
			'/de/things-to-do-city-dubai',
		);
		expect(res.end).toHaveBeenCalled();

		await loadCommonData(context, store);

		expect(mockInitializeServerRequestContext).not.toHaveBeenCalled();
		expect(mockGetCommonData).not.toHaveBeenCalled();
		expect(mockLoadCommonMessages).not.toHaveBeenCalled();
		expect(store.dispatch).not.toHaveBeenCalled();
	});

	it('redirects invalid route language params to English when content language is invalid', () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'not-active',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'de' },
			})),
		} as any;
		const res = {
			end: jest.fn(),
			setHeader: jest.fn(),
			statusCode: 200,
		};
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
				},
			},
			query: {
				lang: 'xx',
			},
			res,
			resolvedUrl: '/xx/things-to-do-city-dubai',
		} as any;

		const context = initServerContext(ctx, store);

		expect(context.lang).toBe('en');
		expect(context.redirect).toEqual({
			destination: '/things-to-do-city-dubai',
			statusCode: 302,
		});
		expect(res.statusCode).toBe(302);
		expect(res.setHeader).toHaveBeenCalledWith(
			'Location',
			'/things-to-do-city-dubai',
		);
		expect(res.end).toHaveBeenCalled();
		expect(store.dispatch).not.toHaveBeenCalled();
	});

	it('passes skipCookieCityHydration through to shared bootstrap', async () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'fr',
			[COOKIE.CURRENT_CITY_CODE]: 'paris',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'fr' },
			})),
		} as any;
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
				},
			},
			query: {
				lang: 'fr',
			},
			resolvedUrl: '/fr/tours/paris/',
		} as any;

		const context = initServerContext(ctx, store);
		await loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});

		expect(mockGetCommonData).toHaveBeenCalledWith(
			expect.objectContaining({
				skipCookieCityHydration: true,
			}),
		);
	});

	it('normalizes _next/data original paths back to the browser route', () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'en',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'en' },
			})),
		} as any;
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
					'x-nextjs-data': '1',
					'x-original-path':
						'/_next/data/build-id/tickets-glca-1.json?cityId=1',
				},
			},
			query: {
				id: '1',
				cityId: '1',
			},
			resolvedUrl: '/[lang]/category/[id]?id=1&cityId=1',
		} as any;

		const context = initServerContext(ctx, store);

		expect(context.asPath).toBe('/tickets-glca-1/?cityId=1');
		expect(context.pathname).toBe('/tickets-glca-1/');
		expect(context.location.href).toBe('/tickets-glca-1/');
		expect(context.location.search).toBe('?cityId=1');
	});

	it('derives lang from pathname for localized _next/data when query.lang is missing', () => {
		const { getFirstValidLocale: realGetFirstValidLocale } =
			jest.requireActual('Utils/localizationUtils') as {
				getFirstValidLocale: (
					localeCodesArray?: string[],
				) => string | undefined;
			};
		mockGetFirstValidLocale.mockImplementation(
			(localeCodesArray?: string[]) =>
				realGetFirstValidLocale(localeCodesArray) ?? 'en',
		);
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'en',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'en' },
			})),
		} as any;
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
					'x-nextjs-data': '1',
					'x-original-path':
						'/_next/data/build-id/es/comedor-glsc-1025.json',
				},
			},
			query: {
				id: '1025',
			},
			resolvedUrl: '/[lang]/subcategory/[id]?id=1025',
		} as any;

		const context = initServerContext(ctx, store);

		expect(context.pathname).toBe('/es/comedor-glsc-1025/');
		expect(context.paramLang).toBe('es');
		expect(context.lang).toBe('es');
	});

	it('reuses the same zStore instance from init to build', async () => {
		mockGet.mockReturnValue({
			[COOKIE.CONTENT_LANG]: 'fr',
			[COOKIE.CURRENT_CURRENCY]: 'EUR',
			[COOKIE.CURRENT_CITY_CODE]: 'paris',
			[COOKIE.SANDBOX_ID]: 'hsid-test',
		});

		const store = {
			dispatch: jest.fn(),
			getState: jest.fn(() => ({
				languageStore: { code: 'en' },
			})),
		} as any;
		const ctx = {
			req: {
				headers: {
					host: 'headout-next-deimos.headout-next-deimos.svc.cluster.local',
					'x-forwarded-host': 'www.headout.com',
					'user-agent': 'jest',
					'x-bot': 'false',
				},
			},
			query: {
				lang: 'fr',
				cookieBanner: 'false',
			},
			resolvedUrl: '/fr/terms-of-use/',
		} as any;

		const context = initServerContext(ctx, store);
		await loadCommonData(context, store);
		const splitResult = getCommonProps(context);

		expect(splitResult.zStore).toBe(context.zStore);
		expect(splitResult.asPath).toBe('/fr/terms-of-use/');
		expect(splitResult.pathname).toBe('/fr/terms-of-use/');
		expect(splitResult.messages).toEqual({ hello: 'json-world' });
		expect(splitResult.zStore.serialize()).toEqual({ cityMap: {} });
	});
});
