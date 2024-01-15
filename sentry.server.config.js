import { init as initSentry } from '@sentry/nextjs';
import { ProfilingIntegration } from '@sentry/profiling-node';

initSentry({
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_SERVER,
	tracesSampleRate: 0.05,
	debug: false,
	environment: process.env.NEXT_PUBLIC_NODE_ENV,
	autoSessionTracking: false,
	ignoreUrls: [/https?:\/\/(www\.)?(localhost|next-deimos)\.com/],
	beforeBreadcrumb(breadcrumb, hint) {
		return breadcrumb.type === 'http' &&
			(hint?.response?.url ?? '').includes('newrelic.com/agent_listener')
			? null
			: breadcrumb;
	},
	profilesSampleRate: 0.05,
	integrations: [new ProfilingIntegration()],
});
