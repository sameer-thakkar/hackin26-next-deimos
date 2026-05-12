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

	it('returns null for non-locale first path segments', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/adsklndasd/privacy-policy/'),
		);

		expect(redirect).toBeNull();
	});

	it('removes invalid locale-like prefixes without a language cookie', () => {
		const redirect = getLanguageRedirect(
			new URL('https://www.headout.com/xx/privacy-policy/?foo=bar'),
		);

		expect(redirect).toEqual({
			destination: '/privacy-policy/?foo=bar',
			permanent: false,
		});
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

	it('does not browser-redirect when the path starts with an explicit locale-like segment', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL('https://www.headout.com/xx/privacy-policy/'),
			{
				acceptLanguageHeader: 'fr-CA,fr;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toBeNull();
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

	it('replaces affiliate lang prefixes using the browser language', () => {
		const redirect = getBrowserLanguageRedirect(
			new URL(
				'https://www.headout.com/es/search/?affiliate_code=test&languageCode=es',
			),
			{
				acceptLanguageHeader: 'de-DE,de;q=0.9,en;q=0.8',
			},
		);

		expect(redirect).toEqual({
			destination: '/de/search/?affiliate_code=test&languageCode=de',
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

	it('strips an invalid locale prefix from exempt paths without prepending cookie language', () => {
		const redirect = getMiddlewareRedirect(
			new URL('https://www.headout.com/xx/about-us/?foo=bar'),
			'www.headout.com',
			{ cookieLang: 'de' },
		);

		expect(redirect).toEqual({
			destination: '/about-us/?foo=bar',
			permanent: false,
		});
	});
});
