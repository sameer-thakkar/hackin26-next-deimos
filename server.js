require('dd-trace').init({
	version: process.env.DD_VERSION,
	// Enable runtime metrics collection
	runtimeMetrics: true,
	// AppSec stack trace configuration
	appsec: {
		stackTrace: {
			enabled: process.env.DD_APPSEC_STACK_TRACE_ENABLED !== 'false',
			maxDepth:
				parseInt(process.env.DD_APPSEC_MAX_STACK_TRACE_DEPTH) || 32,
			maxStackTraces:
				parseInt(process.env.DD_APPSEC_MAX_STACK_TRACES) || 2,
		},
	},

	// Report hostname for better host identification
	reportHostname: true,
});

const http = require('http');
const https = require('https');
const CacheableLookup = require('cacheable-lookup');

// Cache DNS for 5 minutes. K8s internal service ClusterIPs are stable for the
// lifetime of the service, so overriding the default 5s CoreDNS TTL is safe.
// errorTtl:5 prevents retry storms when CoreDNS is slow/flaky.
const dnsCache = new CacheableLookup({
	maxTtl: 300,
	errorTtl: 5,
});

dnsCache.install(http.globalAgent);
dnsCache.install(https.globalAgent);

const express = require('express');
const next = require('next');
// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
const port = parseInt(process.env.PORT, 10) || 4000;
const dev = process.env.APP_ENV === 'development';
const app = next({ dev });
const handle = app.getRequestHandler();

const TIME = {
	SECONDS_IN_DAY: 60 * 60 * 24,
	SECONDS_IN_HOUR: 60 * 60,
	SECONDS_IN_MINUTE: 60,
};

const removeScripts = html => {
	// Regular expression pattern to match script tags
	const scriptTagPattern = /<script[\s\S]*?>[\s\S\n]*?<\/script>/gi;

	// Regular expression pattern to match script tags with type="application/ld+json"
	const ldJsonScriptPattern = /type=["']?application\/ld\+json["']?/gi;

	// Remove script tags except for type="application/ld+json"
	const modifiedHTML = html.replace(scriptTagPattern, scriptTag => {
		return scriptTag.match(ldJsonScriptPattern) ? scriptTag : '';
	});

	return modifiedHTML;
};

const getByteLength = payload =>
	new TextEncoder().encode(payload).buffer.byteLength;

app.prepare().then(() => {
	const server = express();

	server.disable('x-powered-by');

	// @ts-expect-error TS(7006): Parameter 'req' implicitly has an 'any' type.
	server.get('/covid-travel-restrictions/*', (req, res) => {
		res.redirect(
			302,
			`https://traveltracker.headout.com${req.originalUrl.replace(
				'/covid-travel-restrictions',
				'',
			)}`,
		);
	});

	// @ts-expect-error TS(7006): Parameter 'req' implicitly has an 'any' type.
	server.get('/partner/*', (req, res) => {
		res.redirect(
			302,
			`https://partner.headout.com${req.originalUrl.replace(
				'/partner',
				'',
			)}`,
		);
	});

	// Headout Mobile Apps
	// @ts-expect-error TS(6133): 'req' is declared but its value is never read.
	server.get('/app', (req, res) => {
		res.redirect(302, 'https://headout.app.link/32Zz99pJMmb');
	});

	// Embed Redirects
	// @ts-expect-error TS(7006): Parameter 'req' implicitly has an 'any' type.
	server.get('/privacy-policy', (req, res, next) => {
		if (
			req.query.source === 'ios_app' ||
			req.query.source === 'android_app'
		) {
			res.sendFile('src/html/privacy-policy.html', { root: __dirname });
		} else {
			next();
		}
	});

	// @ts-expect-error TS(7006): Parameter 'req' implicitly has an 'any' type.
	server.get('/terms-of-use', (req, res, next) => {
		if (
			req.query.source === 'ios_app' ||
			req.query.source === 'android_app'
		) {
			res.sendFile('src/html/terms-of-use.html', { root: __dirname });
		} else {
			next();
		}
	});

	// Embed Redirects
	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.get('/attractions-tracker-table', (req, res) => {
		if (req.query.mobile === '1') {
			res.redirect(
				301,
				'https://airtable.com/embed/shraqmmKupJPPesvY?backgroundColor=gray&viewControls=on',
			);
		}
		res.redirect(
			301,
			'https://airtable.com/embed/shrxPunRNi4o7WOoD?backgroundColor=gray&viewControls=on',
		);
	});

	// Hub
	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.get('/join', (req, res) => {
		res.redirect(301, 'https://hub.headout.com');
	});

	// Health Check
	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.all('/api/health-check', (req, res) => {
		res.status(200).json({
			status: 'Ok',
		});
	});

	server.get('/:lang?/attractions/*', (req, res, next) => {
		const { params, headers } = req;
		const path = params?.[0];

		if (path && !path.includes('-e-')) {
			const host = headers['x-forwarded-host'] ?? headers.host;
			const protocol = req.secure ? 'https://' : 'http://';
			const langParam = params?.lang ? `${params.lang}/` : '';
			const redirectUrl = `${protocol}${host}/${langParam}places-to-visit/${path}`;
			res.redirect(301, redirectUrl);
		} else {
			next();
		}
	});

	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.get('/:lang/*', (req, res, next) => {
		const lang = req?.params?.lang;
		const UNSUPPORTED_LANGUAGE_CODES = ['zh-hant'];

		if (UNSUPPORTED_LANGUAGE_CODES.includes(lang)) {
			return res.sendStatus(404);
		} else {
			next();
		}
	});

	server.use((req, res, next) => {
		const originalEnd = res.end;
		const originalSetHeader = res.setHeader.bind(res);
		const isBotHeader = req.headers['x-bot'] === 'true';
		const isBotQuery = typeof req.query.bot !== 'undefined';
		const isBot = isBotQuery || isBotHeader;
		const isBookingFlow = /\/book\//.test(req.path);

		if (!isBot) return next();

		res.end = function (data, encoding) {
			if (
				!isBookingFlow &&
				isBot &&
				res.getHeader('content-type')?.includes('text/html') &&
				data
			) {
				const modifiedData = removeScripts(data);
				res.setHeader('Content-Length', getByteLength(modifiedData));
				data = modifiedData;
			}
			originalEnd.call(res, data, encoding);
		};

		res.setHeader = function (name, value) {
			/**
			 * Cookies generate Cache Keys, Bots anyways discards these
			 * but our CDN will still make copies of different cookie value combination
			 * removing helps improve the CDN Hit ratio for bots.
			 */
			if (isBot && name.toLowerCase() === 'set-cookie') {
				return;
			}
			originalSetHeader(name, value);
		};

		next();
	});

	server.use((req, res, next) => {
		const isAPIRoute = /\/(fe)?api\//.test(req.path);
		const isBookingFlow = /\/book\//.test(req.path);
		const isCacheBypassed = req.query.bypassCache === 'true';

		if (isCacheBypassed) {
			res.setHeader('Cache-Control', 'no-cache, no-store, private');
		} else if (!isAPIRoute && !isBookingFlow) {
			const isBot = req.headers['x-bot'] === 'true';
			const isDiscoveryPage = /(-e-|-c-|-ca-|-sc-)\d+|-city-[a-z]+/.test(
				req.path,
			);

			const staleIfErrorTTL = TIME.SECONDS_IN_DAY * 1;
			let staleWhileRevalidateTTL = TIME.SECONDS_IN_DAY * 1; // regular user staleness ttl
			let maxAge = null;

			if (isBot) {
				staleWhileRevalidateTTL = TIME.SECONDS_IN_DAY * 7;
				maxAge = TIME.SECONDS_IN_DAY * 4;
			}

			if (isDiscoveryPage && !isBot) {
				maxAge = TIME.SECONDS_IN_HOUR * 4;
			}

			const swrCacheCtrl = `stale-while-revalidate=${staleWhileRevalidateTTL}`;
			const sieCacheCtrl = `stale-if-error=${staleIfErrorTTL}`;
			const maxAgeCacheCtrl = maxAge ? `max-age=${maxAge}` : '';

			const cacheCtrlHeader = [
				'public',
				swrCacheCtrl,
				sieCacheCtrl,
				maxAgeCacheCtrl,
			]
				.filter(c => c)
				.join(', ');

			res.setHeader('Cache-Control', cacheCtrlHeader);
		}
		next();
	});

	server.use((req, res, next) => {
		// Make cache depend on both currency and language cookies
		const originalSetHeaderCombined = res.setHeader.bind(res);

		res.setHeader = function (name, value) {
			const lowerName = name.toLowerCase();

			switch (lowerName) {
				case 'vary':
					// If setting Vary header, ensure our values are included
					const existingVary = res.getHeader('Vary') || '';
					const varyValues = new Set();

					// Add existing vary values
					if (existingVary) {
						existingVary
							.split(',')
							.forEach(v => varyValues.add(v.trim()));
					}

					// Add our required vary values
					value.split(',').forEach(v => varyValues.add(v.trim()));

					// Always include Cookie for currency/language
					varyValues.add('Cookie');
					varyValues.add('Accept-Encoding');
					varyValues.add('User-Agent');

					value = Array.from(varyValues).join(', ');
					break;
			}

			return originalSetHeaderCombined(name, value);
		};

		next();
	});

	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.all('*', (req, res) => {
		return handle(req, res);
	});

	// @ts-expect-error TS(2304): Cannot find name 'server'.
	const serverInstance = server.listen(port, err => {
		if (err) throw err;
	});

	serverInstance.keepAliveTimeout = 122 * 1000;
	serverInstance.headersTimeout = 130 * 1000;
});
