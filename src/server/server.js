import 'babel-polyfill';
import path from 'path';
import express from 'express';
import PaperTrail from 'Server/paperTrail';
// import expressStaticGzip from 'express-static-gzip';
import session from 'express-session';
import addRequestId from 'express-request-id';
import RavenUtils from 'Utils/ravenUtils';
import initCookies from './initCookies';
import PaymentUtils from 'Utils/paymentUtils';
import respond from './respond';
import ampRespond from '../amp/router/respond';
import errorHandler from './errorHandler';
import ServerUtils from './serverUtils';
import { PORT, SESSION_MANAGER_SETTINGS } from './constants';
import {
	BOOKING_FLOW_STAGE,
	PAYMENT_FAILURE_MESSAGE,
	THREE_DS_MESSAGE,
} from 'Constants/constants';
import redirectToLandingPage from '../html/redirect3DS';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';

const stackdriverErrorReporter = require('@google-cloud/error-reporting').ErrorReporting(
	{
		ignoreEnvironmentCheck: true,
		reportUnhandledRejections: true,
		projectId: process.env.GCLOUD_PROJECT,
		credentials: process.env.GOOGLE_APPLICATION_CREDENTIALS,
		serviceContext: {
			service: `deimos-${process.env.NODE_ENV}`,
			version: process.env.RELEASE_VERSION,
			minorVersion: null,
		},
	},
);

/* eslint-enable import/imports-first */

process.on('unhandledRejection', e => {
	stackdriverErrorReporter.report(e);
	ServerUtils.logger.error('unhandledRejection', e);
});

process.on('uncaughtException', e => {
	stackdriverErrorReporter.report(e);
	ServerUtils.logger.error('uncaughtException', e);
});
const cookiesMiddleware = require('universal-cookie-express');
const cookieParser = require('cookie-parser');
const app = express();

// initialize sentry error-reporting
const Raven = require('raven');
Raven.config(RavenUtils.getServerDSN()).install();
app.use(Raven.requestHandler());

app.use(addRequestId());
app.use(cookieParser());
app.use(cookiesMiddleware());
app.use(initCookies());

app.use(PaperTrail.logRequest());

app.use(session(SESSION_MANAGER_SETTINGS));

// Expose static assets
app.use(
	'/dist/client',
	express.static(path.join(__dirname, '../../build/client')),
);

// app.use(
// 	'/dist/client',
// 	expressStaticGzip(path.join(__dirname, '../../build/client'), {
// 		enableBrotli: true,
// 		orderPreference: ['br', 'gz'],
// 		setHeaders: (res, _path) => {
// 			res.setHeader('Cache-Control', 'public, max-age=31536000');
// 		},
// 	}),
// );

app.use(
	'/dist/svg',
	express.static(path.join(__dirname, '../../build/svg'), { maxage: '365d' }),
);
app.use(
	'/widget/latest',
	express.static(path.join(__dirname, '../../build/embed')),
);
app.use('/static', express.static(path.join(__dirname, '/../../', 'static')));
app.use('/amp', ampRespond());
app.use((req, res, next) => {
	const { url } = req;
	if (
		url === '/manifest.json' ||
		url === '/service-worker.js' ||
		url === '/opensearch.xml'
	) {
		res.set('Cache-Control', 'public, max-age=3600');
		res.sendFile(url, { root: path.join(__dirname, '/../../') });
		return;
	}
	next();
});

app.get('/favicon.ico', (req, res) => {
	res.sendFile('static/favicons/favicon.ico', {
		root: path.join(__dirname, '../../'),
	});
});

app.get('/health-check', (req, res) => {
	res.json({ status: 'ok' });
});

// Not using this route
// app.get('/love-knows-no-wall', (req, res) => {
// 	res.sendFile('src/html/love-knows-no-wall.html', {root: path.join(__dirname, '/../../')});
// });

/*
	Not using this route anymore, this is for the redemption center
	Was using itinerary id here, so of no use here, we shifted everything to booking ID

 */

// app.get('/etickets/validate', (req, res) => {
// 	res.sendFile('src/html/vendor-etickets.html', {root: path.join(__dirname, '/../../')});
// });

// app.get('/etickets/validate/:id', (req, res) => {
// 	res.sendFile('src/html/vendor-eticket-redeem.html', {root: path.join(__dirname, '/../../')});
// });

app.get('/intermiles/form', (req, res) => {
	res.sendFile('src/html/intermiles-redeem.html', {
		root: path.join(__dirname, '/../../'),
	});
});

app.get('/3ds-verification/:piid/success', (req, res) => {
	const { piid } = req.params;
	const sessionId = req.query['cko-session-id'];
	Raven.captureMessage(THREE_DS_MESSAGE.SUCCESS, {
		extra: {
			piid,
			sessionId,
		},
	});
	PaymentUtils.confirmPayment(piid, sessionId);
	res.send(
		redirectToLandingPage(
			getBookingFlowUrl({
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
				key: piid,
				trackConversion: true,
			}),
		),
	);
});

app.get('/3ds-verification/:piid/failure', (req, res) => {
	const { piid } = req.params;
	const sessionId = req.query['cko-session-id'];
	const tourGroupId = req.query.tgid;
	PaymentUtils.confirmPayment(piid, sessionId);
	Raven.captureMessage(THREE_DS_MESSAGE.FAILURE, {
		extra: {
			piid,
			sessionId,
			tourGroupId,
		},
	});
	res.send(
		redirectToLandingPage(
			`/book/${tourGroupId}?sourcePiid=${piid}&errorMessage=${encodeURIComponent(
				PAYMENT_FAILURE_MESSAGE,
			)}`,
		),
	);
});

// NB: Keeping this is here. Will activate with Cloudfront changes going in.
// app.use((_req, res, next) => {
// 	res.set('Cache-Control', 'public, max-age=3600');
// 	next();
// })
app.use(respond());

// first error handler identifies error, sets status code and sends error response
app.use(errorHandler());

// external error handlers for tracking errors
app.use(Raven.errorHandler());

app.use(stackdriverErrorReporter.express);

// keeping it temporarily here, will figure when many pages come up
// TODO: Figure out better way to enlist these static html pages

// For Translation
// FIXME: Not a good way to do it.
global.navigator = null;

ServerUtils.logger.info('starting server at: ', new Date());
ServerUtils.logger.info('log level', process.env.LOG_LEVEL);
app.listen(PORT);
