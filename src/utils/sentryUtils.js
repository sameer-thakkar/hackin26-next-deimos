import * as Sentry from '@sentry/browser';
import { Integrations } from '@sentry/tracing';
import { NODE_ENV } from 'Constants/constants';

export const initSentry = () => {
	Sentry.init({
		dsn:
			'https://1d3c8e37d86e406db288e2b2320d29c1@o45960.ingest.sentry.io/98800',
		integrations: [new Integrations.BrowserTracing()],
		tracesSampleRate: 1.0,
		environment: process.env.NEXT_PUBLIC_NODE_ENV,
		release: process.env.RELEASE_VERSION,
		shouldSendCallback: () =>
			process.env.NEXT_PUBLIC_NODE_ENV !== NODE_ENV.DEV,
		ignoreUrls: [/https?:\/\/(www\.)?(localhost|stage-headout)\.com/],
	});
};
