const express = require('express');
const next = require('next');
const promClient = require('prom-client');
// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
const port = parseInt(process.env.PORT, 10) || 4000;
const dev = process.env.APP_ENV === 'development';
const app = next({ dev });
const handle = app.getRequestHandler();

const registry = new promClient.Registry();
promClient.collectDefaultMetrics({
	register: registry,
});

app.prepare().then(() => {
	const server = express();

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

	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.get('/metrics', async (_, res) => {
		return res.send(await registry.metrics());
	});

	// @ts-expect-error TS(2304): Cannot find name 'server'.
	server.get('/:lang/*', (req, res, next) => {
		const lang = req?.params?.lang;
		const SEO_NON_INDEXABLE_LANGUAGE_CODES = [
			'ja',
			'ko',
			'zh-hans',
			'zh-hant',
		];
		if (SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(lang)) {
			return res.sendStatus(404);
		} else {
			next();
		}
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
