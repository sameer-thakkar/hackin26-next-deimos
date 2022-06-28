require('newrelic');
const express = require('express');
const next = require('next');
const promClient = require('prom-client');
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

	server.get('/covid-travel-restrictions/*', (req, res) => {
		res.redirect(
			302,
			`https://traveltracker.headout.com${req.originalUrl.replace(
				'/covid-travel-restrictions',
				'',
			)}`,
		);
	});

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
	server.get('/app', (req, res) => {
		res.redirect(302, 'https://headout.app.link/32Zz99pJMmb');
	});

	// Embed Redirects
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

	// Careers
	server.get('/careers', (req, res) => {
		res.redirect(
			301,
			'https://www.notion.so/headouthub/Why-join-Headout-9da5d0e68b0240c680705356b6227dc6',
		);
	});

	// Hub
	server.get('/join', (req, res) => {
		res.redirect(301, 'https://hub.headout.com');
	});

	// Health Check
	server.all('/api/health-check', (req, res) => {
		res.status(200).json({
			status: 'Ok',
		});
	});

	server.get('/metrics', async (_, res) => {
		return res.send(await registry.metrics());
	});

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

	server.all('*', (req, res) => {
		return handle(req, res);
	});

	const serverInstance = server.listen(port, err => {
		if (err) throw err;
	});

	serverInstance.keepAliveTimeout = 122 * 1000;
	serverInstance.headersTimeout = 130 * 1000;
});
