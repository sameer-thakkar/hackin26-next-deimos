import { init as initSentry } from '@sentry/nextjs';

initSentry({
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_CLIENT,
	environment: process.env.NEXT_PUBLIC_NODE_ENV,
	tracesSampler: () => 0,
	debug: false,
	autoSessionTracking: false,
	ignoreUrls: [/https?:\/\/(www\.)?(localhost|next-deimos)\.com/],
});
