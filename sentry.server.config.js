/* Node Dependencies */
import * as Sentry from '@sentry/nextjs';

Sentry.init({
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_SERVER,
	tracesSampleRate: 0,
	debug: false,
	environment: process.env.NEXT_PUBLIC_NODE_ENV,
	autoSessionTracking: false,
	ignoreUrls: [/https?:\/\/(www\.)?(localhost|next-deimos)\.com/],
});
