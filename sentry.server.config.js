/* Node Dependencies */
import * as Sentry from '@sentry/nextjs';
import {
	CaptureConsole as CaptureConsoleIntegration,
	Offline as OfflineIntegration,
} from '@sentry/integrations';

Sentry.init({
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_SERVER,
	tracesSampleRate: 0,
	debug: false,
	environment: process.env.NEXT_PUBLIC_NODE_ENV,
	integrations: [
		new CaptureConsoleIntegration({
			levels: ['error', 'info', 'log'],
		}),
		new OfflineIntegration(),
	],
	autoSessionTracking: false,
	ignoreUrls: [/https?:\/\/(www\.)?(localhost|next-deimos)\.com/],
});
