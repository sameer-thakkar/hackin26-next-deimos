import {
	getAmpRedirect,
	getAudioGuideRedirect,
	getBrowserLanguageRedirect,
	getCookieLanguageRedirect,
	getLanguageRedirect,
	getMiddlewareRedirect,
	getWhitelabelRedirect,
} from './middlewareRedirects';

const LANGUAGE_CODE_QUERY_PARAM = 'languageCode';

describe('middlewareRedirects', () => {
	it('strips amp while preserving the rest of the query string', () => {
		const redirect = getAmpRedirect(
			new URL('https://www.headout.com/search/?amp=1&foo=bar'),
		);

		expect(redirect).toEqual({
			destination: '/search/?foo=bar',
			permanent: true,
		});
	});

	it('redirects for truthy amp values to match legacy behavior', () => {
		const redirect = getAmpRedirect(
			new URL('https://www.headout.com/search/?amp=true&foo=bar'),
		);

		expect(redirect).toEqual({
			destination: '/search/?foo=bar',
			permanent: true,
		});
	});

	it('returns a clean pathname when amp is the only query param', () => {
		const redirect = getAmpRedirect(
			new URL('https://www.headout.com/search/?amp=1'),
		);

		expect(redirect).toEqual({
			destination: '/search/',
			permanent: true,
		});
	});

	it('redirects audio guide deeplinks to the canonical route', () => {
		expect(getAudioGuideRedirect('/audio-guide/deeplink/')).toEqual({
			destination: '/audio-guide',
			permanent: true,
		});
	});

	it('canonicalizes uppercase language segments', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/FR/privacy-policy/'),
		);

		expect(redirect).toEqual({
			destination: '/fr/privacy-policy/',
			permanent: false,
		});
	});

	it('strips /en/ from non-voucher routes', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/en/privacy-policy/?foo=bar'),
		);

		expect(redirect).toEqual({
			destination: '/privacy-policy/?foo=bar',
			permanent: false,
		});
	});

	it('preserves pathname shape when there is no trailing slash', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/FR/privacy-policy'),
		);

		expect(redirect).toEqual({
			destination: '/fr/privacy-policy',
			permanent: false,
		});
	});

	it('canonicalizes languageCode onto the pathname and removes the query param', () => {
		const redirect = getLanguageRedirect(
			new URL(
				`https://www.headout.com/fr/terms-of-use/?${LANGUAGE_CODE_QUERY_PARAM}=de&foo=bar`,
			),
		);

		expect(redirect).toEqual({
			destination: '/de/terms-of-use/?foo=bar',
			permanent: false,
		});
	});

	it('does not treat languageCode query as conflicting when the first segment is not a locale (collection slug)', () => {
		const redirect = getLanguageRedirect(
			new URL(
				`https://www.headout.com/crazy-horse-paris-tickets-c-238/?${LANGUAGE_CODE_QUERY_PARAM}=en&utm_source=x`,
			),
		);

		expect(redirect).toBeNull();
	});

	it('returns null for non-locale first path segments', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/adsklndasd/privacy-policy/'),
		);

		expect(redirect).toBeNull();
	});

	it('does not strip three-letter slug prefixes as invalid locales', () => {
		const redirect = getLanguageRedirect(
			new URL(
				'https://www.headout.com/spa/traditional-moroccan-steam-hammam-and-spa-massage-e-14257/',
			),
		);

		expect(redirect).toBeNull();
	});

	it('does not strip unsupported two-letter slug prefixes as invalid locales', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/xx/things-to-do-city-dubai/'),
		);

		expect(redirect).toBeNull();
	});

	it('keeps /voucher/ routes on indexable languages', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/ar/voucher/?foo=bar'),
		);

		expect(redirect).toEqual({
			destination: '/en/voucher/?foo=bar',
			permanent: false,
		});
	});

	it('redirects to the browser preferred non-default language when no lang or cookie is present', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL('https://www.headout.com/search/?foo=bar'),
			{
				acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination: '/fr/search/?foo=bar',
			permanent: false,
		});
	});

	it('does not browser-redirect when a language cookie is already present', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL('https://www.headout.com/search/?foo=bar'),
			{
				acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
				cookieLang: 'de',
			},
		);

		expect(redirect).toBeNull();
	});

	it('redirects to the cookie language when the URL has no explicit lang prefix', () => {
		const redirect = getCookieLanguageRedirect(
			new URL('https://www.headout.com/vatican-tickets-c-189/'),
			{ cookieLang: 'de' },
		);

		expect(redirect).toEqual({
			destination: '/de/vatican-tickets-c-189/',
			permanent: false,
		});
	});

	it('redirects Next.js data requests to the cookie-lang page URL, not the data URL', () => {
		// Client-side navigation fires `_next/data/<buildId>/<path>.json`
		// requests through the middleware. Redirecting that pathname verbatim
		// (e.g. `/es/_next/data/<buildId>/vatican-tickets-c-189.json`) yields a
		// non-routable URL and the rewrite can no longer extract `:id` from
		// `-c-189`, leaving the collection page with `id` undefined.
		const redirect = getCookieLanguageRedirect(
			new URL(
				'https://www.headout.com/_next/data/abc123/vatican-tickets-c-189.json',
			),
			{ cookieLang: 'es' },
		);

		expect(redirect).toEqual({
			destination: '/es/vatican-tickets-c-189/',
			permanent: false,
		});
	});

	it('preserves the query string when redirecting to the cookie language', () => {
		const redirect = getCookieLanguageRedirect(
			new URL('https://www.headout.com/search/?foo=bar'),
			{ cookieLang: 'de' },
		);

		expect(redirect).toEqual({
			destination: '/de/search/?foo=bar',
			permanent: false,
		});
	});

	it('cookie-redirects without stripping slug prefixes that look like unsupported language codes', () => {
		const redirect = getMiddlewareRedirect(
			new URL(
				'https://www.headout.com/spa/traditional-moroccan-steam-hammam-and-spa-massage-e-14257/',
			),
			'www.headout.com',
			{ cookieLang: 'de' },
		);

		expect(redirect).toEqual({
			destination:
				'/de/spa/traditional-moroccan-steam-hammam-and-spa-massage-e-14257/',
			permanent: false,
		});
	});

	it('does not cookie-redirect when the URL already has an explicit lang prefix', () => {
		const redirect = getCookieLanguageRedirect(
			new URL('https://www.headout.com/fr/search/'),
			{ cookieLang: 'de' },
		);

		expect(redirect).toBeNull();
	});

	it('does not cookie-redirect when the cookie language is the default', () => {
		const redirect = getCookieLanguageRedirect(
			new URL('https://www.headout.com/search/'),
			{ cookieLang: 'en' },
		);

		expect(redirect).toBeNull();
	});

	it('does not cookie-redirect when the cookie language is unsupported', () => {
		const redirect = getCookieLanguageRedirect(
			new URL('https://www.headout.com/search/'),
			{ cookieLang: 'xx' },
		);

		expect(redirect).toBeNull();
	});

	it('does not cookie-redirect bots', () => {
		const redirect = getCookieLanguageRedirect(
			new URL('https://www.headout.com/search/'),
			{ cookieLang: 'de', isUABot: true },
		);

		expect(redirect).toBeNull();
	});

	it('does not browser-redirect when the path starts with an explicit supported locale segment', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL('https://www.headout.com/fr/privacy-policy/'),
			{
				acceptLanguageHeader: 'de-DE,de;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toBeNull();
	});

	it('browser-redirects slug prefixes that look like language codes but are unsupported', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/spa/traditional-moroccan-steam-hammam-and-spa-massage-e-14257/',
			),
			{
				acceptLanguageHeader: 'de-DE,de;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/de/spa/traditional-moroccan-steam-hammam-and-spa-massage-e-14257/',
			permanent: false,
		});
	});

	it('does not browser-redirect bots', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL('https://www.headout.com/search/'),
			{
				acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
				isUABot: true,
			},
		);

		expect(redirect).toBeNull();
	});

	it('affiliate: redirects to browser lang when no locale prefix and browser is non-default', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/grand-egyptian-museum-tickets-c-5223/?utm_campaign=it&affiliate_code=dDxiP1&utm_content=link&utm_medium=affiliate&utm_source=grande-museo-egizio.it&languageCode=pt&currencyCode=EUR',
			),
			{
				acceptLanguageHeader: 'nl,en;q=0.9',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/nl/grand-egyptian-museum-tickets-c-5223/?utm_campaign=it&affiliate_code=dDxiP1&utm_content=link&utm_medium=affiliate&utm_source=grande-museo-egizio.it&languageCode=nl&currencyCode=EUR',
			permanent: false,
		});
	});

	it('affiliate: replaces existing locale prefix with browser lang', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/pt/grand-egyptian-museum-tickets-c-5223/?utm_campaign=it&affiliate_code=dDxiP1&utm_content=link&utm_medium=affiliate&utm_source=grande-museo-egizio.it&languageCode=pt&currencyCode=EUR',
			),
			{
				acceptLanguageHeader: 'ru,en;q=0.9',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/ru/grand-egyptian-museum-tickets-c-5223/?utm_campaign=it&affiliate_code=dDxiP1&utm_content=link&utm_medium=affiliate&utm_source=grande-museo-egizio.it&languageCode=ru&currencyCode=EUR',
			permanent: false,
		});
	});

	it('affiliate: no redirect when locale prefix already matches browser lang', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/nl/grand-egyptian-museum-tickets-c-5223/?affiliate_code=dDxiP1&languageCode=nl&currencyCode=EUR',
			),
			{
				acceptLanguageHeader: 'nl,en;q=0.9',
			},
		);

		expect(redirect).toBeNull();
	});

	it('affiliate: no redirect when browser lang is English (default) — prevents /en/ loop', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/grand-egyptian-museum-tickets-c-5223/?affiliate_code=dDxiP1&languageCode=pt&currencyCode=EUR',
			),
			{
				acceptLanguageHeader: 'en,nl;q=0.9,ru;q=0.8',
			},
		);

		expect(redirect).toBeNull();
	});

	it('affiliate: cookie lang skips browser detection entirely', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/crazy-horse-paris-tickets-c-238/?affiliate_code=2HpAZU&languageCode=en&currencyCode=USD',
			),
			{
				acceptLanguageHeader: 'nl,en;q=0.9',
				cookieLang: 'fr',
			},
		);

		expect(redirect).toBeNull();
	});

	it('affiliate: cookie lang redirects via getCookieLanguageRedirect for affiliate URLs', () => {
		const redirect = getCookieLanguageRedirect(
			new URL(
				'https://www.headout.com/crazy-horse-paris-tickets-c-238/?affiliate_code=2HpAZU&languageCode=en&currencyCode=USD',
			),
			{
				cookieLang: 'fr',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/fr/crazy-horse-paris-tickets-c-238/?affiliate_code=2HpAZU&languageCode=en&currencyCode=USD',
			permanent: false,
		});
	});

	it('affiliate: cookie lang replaces an existing locale prefix', () => {
		const redirect = getCookieLanguageRedirect(
			new URL(
				'https://www.headout.com/fr/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			),
			{
				cookieLang: 'de',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/de/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			permanent: false,
		});
	});

	it('affiliate: default cookie lang removes an existing locale prefix', () => {
		const redirect = getCookieLanguageRedirect(
			new URL(
				'https://www.headout.com/fr/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			),
			{
				cookieLang: 'en',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			permanent: false,
		});
	});

	it('affiliate: no redirect loop when cookie matches locale prefix', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/nl/crazy-horse-paris-tickets-c-238/?affiliate_code=2HpAZU&languageCode=en&currencyCode=USD',
			),
			{
				acceptLanguageHeader: 'nl,en;q=0.9',
				cookieLang: 'nl',
			},
		);

		expect(redirect).toBeNull();
	});

	it('affiliate: cookie lang does not redirect when it matches the locale prefix', () => {
		const redirect = getCookieLanguageRedirect(
			new URL(
				'https://www.headout.com/nl/crazy-horse-paris-tickets-c-238/?affiliate_code=2HpAZU&languageCode=en&currencyCode=USD',
			),
			{
				cookieLang: 'nl',
			},
		);

		expect(redirect).toBeNull();
	});

	it('affiliate: replaces /en/ prefix with browser language when browser is non-default', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/en/search/?affiliate_code=test&languageCode=en',
			),
			{
				acceptLanguageHeader: 'fr-FR,fr;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination: '/fr/search/?affiliate_code=test&languageCode=fr',
			permanent: false,
		});
	});

	it('normal: no redirect when locale prefix present and browser lang differs', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/pt/grand-egyptian-museum-tickets-c-5223/',
			),
			{
				acceptLanguageHeader: 'it,en;q=0.9',
			},
		);

		expect(redirect).toBeNull();
	});

	it('normal: redirects to browser lang when no locale prefix', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/grand-egyptian-museum-tickets-c-5223/',
			),
			{
				acceptLanguageHeader: 'it,en;q=0.9',
			},
		);

		expect(redirect).toEqual({
			destination: '/it/grand-egyptian-museum-tickets-c-5223/',
			permanent: false,
		});
	});

	it('normal: cookie lang wins over browser lang when no locale prefix', () => {
		const redirect = getCookieLanguageRedirect(
			new URL(
				'https://www.headout.com/grand-egyptian-museum-tickets-c-5223/',
			),
			{
				cookieLang: 'fr',
			},
		);

		expect(redirect).toEqual({
			destination: '/fr/grand-egyptian-museum-tickets-c-5223/',
			permanent: false,
		});
	});

	it('affiliate: middleware redirects to non-English browser lang when cookie is absent', () => {
		const redirect = getMiddlewareRedirect(
			new URL(
				'https://www.headout.com/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			),
			'www.headout.com',
			{
				acceptLanguageHeader: 'de-DE,de;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/de/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			permanent: false,
		});
	});

	it('affiliate: middleware replaces affiliate locale prefix with non-English browser lang when cookie is absent', () => {
		const redirect = getMiddlewareRedirect(
			new URL(
				'https://www.headout.com/fr/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			),
			'www.headout.com',
			{
				acceptLanguageHeader: 'de-DE,de;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/de/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			permanent: false,
		});
	});

	it('affiliate: middleware removes non-English locale prefix when browser lang is English and cookie is absent', () => {
		const redirect = getMiddlewareRedirect(
			new URL(
				'https://www.headout.com/fr/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			),
			'www.headout.com',
			{
				acceptLanguageHeader: 'en-US,en;q=0.9,de;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination:
				'/billets-delphinarium-dubai-c-111/?affiliate_code=2HpAZU&utm_content=link&utm_medium=affiliate&utm_source=https%3A%2F%2Fktasim.com',
			permanent: false,
		});
	});

	it('redirects whitelabel book domains away from unsupported content routes', () => {
		expect(
			getWhitelabelRedirect('book.tickets.co.uk', '/fr/privacy-policy/'),
		).toEqual({
			destination: 'https://www.tickets.co.uk',
			permanent: false,
		});
	});

	it('skips whitelabel redirects for booking flow routes', () => {
		expect(
			getWhitelabelRedirect('book.tickets.co.uk', '/book/123/'),
		).toBeNull();
	});

	it('applies redirects in the same order as _app fallback logic', () => {
		const redirect = getMiddlewareRedirect(
			new URL('https://book.tickets.co.uk/en/privacy-policy/?amp=1'),
			'book.tickets.co.uk',
		);

		expect(redirect).toEqual({
			destination: '/en/privacy-policy/',
			permanent: true,
		});
	});

	it('applies canonical path redirects before browser-language redirects', () => {
		const redirect = getMiddlewareRedirect(
			new URL('https://www.headout.com/FR/privacy-policy/'),
			'www.headout.com',
			{
				acceptLanguageHeader: 'de-DE,de;q=0.9',
			},
		);

		expect(redirect).toEqual({
			destination: '/fr/privacy-policy/',
			permanent: false,
		});
	});

	it('passes through non-locale URLs to the app layer for handling', () => {
		const redirect = getMiddlewareRedirect(
			new URL(
				'https://www.headout.com/adsklndasd/erlebnisse-city-naples/',
			),
			'www.headout.com',
			{ isUABot: true },
		);

		expect(redirect).toBeNull();
	});

	it('does not cookie-redirect locale injection–exempt marketing paths', () => {
		expect(
			getCookieLanguageRedirect(
				new URL('https://www.headout.com/about-us/'),
				{ cookieLang: 'de' },
			),
		).toBeNull();
		expect(
			getCookieLanguageRedirect(
				new URL('https://www.headout.com/careers/jobs/'),
				{ cookieLang: 'es' },
			),
		).toBeNull();
		expect(
			getCookieLanguageRedirect(
				new URL(
					`https://www.headout.com/hsid-provider.html/?${LANGUAGE_CODE_QUERY_PARAM}=es`,
				),
				{ cookieLang: 'es' },
			),
		).toBeNull();
	});

	it('does not browser-redirect locale injection–exempt marketing paths', () => {
		expect(
			getBrowserLanguageRedirect(
				new URL('https://www.headout.com/headout-reviews/'),
				{
					acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
				},
			),
		).toBeNull();
	});

	it('does not merge languageCode onto exempt paths from canonical language redirect', () => {
		expect(
			getLanguageRedirect(
				new URL(
					`https://www.headout.com/about-us/?${LANGUAGE_CODE_QUERY_PARAM}=de&foo=bar`,
				),
			),
		).toBeNull();
	});

	it('does not inject cookie language into locale-prefixed exempt paths', () => {
		const redirect = getMiddlewareRedirect(
			new URL('https://www.headout.com/fr/about-us/?foo=bar'),
			'www.headout.com',
			{ cookieLang: 'de' },
		);

		expect(redirect).toBeNull();
	});

	it('does not inject locale into dex-pn paths', () => {
		expect(
			getCookieLanguageRedirect(
				new URL('https://www.headout.com/dex-pn/'),
				{ cookieLang: 'de' },
			),
		).toBeNull();
		expect(
			getBrowserLanguageRedirect(
				new URL('https://www.headout.com/dex-pn/'),
				{
					acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
				},
			),
		).toBeNull();
		expect(
			getLanguageRedirect(
				new URL(
					`https://www.headout.com/dex-pn/?${LANGUAGE_CODE_QUERY_PARAM}=es`,
				),
			),
		).toBeNull();
	});

	it('does not inject locale into FE API paths', () => {
		const payloadUrl = new URL(
			`https://www.headout.com/feapi/payload-longform/?uid=sc-1002-DUBAI&lang=it&${LANGUAGE_CODE_QUERY_PARAM}=de`,
		);

		expect(
			getCookieLanguageRedirect(payloadUrl, { cookieLang: 'it' }),
		).toBeNull();
		expect(
			getBrowserLanguageRedirect(payloadUrl, {
				acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
			}),
		).toBeNull();
		expect(getLanguageRedirect(payloadUrl)).toBeNull();
		expect(
			getMiddlewareRedirect(payloadUrl, 'www.headout.com', {
				acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
				cookieLang: 'it',
			}),
		).toBeNull();
	});
});
