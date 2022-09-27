/* Node Dependencies */
import * as Sentry from '@sentry/nextjs';
import { NEXT_LOCATION_PAGE_PATH } from 'Constants/constants';

Sentry.init({
	dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_CLIENT,
	environment: process.env.NEXT_PUBLIC_NODE_ENV,
	tracesSampler: samplingContext => {
		let transactionName = samplingContext.transactionContext.name;
		//decrease sampling for high throughput pages
		if (
			NEXT_LOCATION_PAGE_PATH.EXPERIENCE_PAGE.includes(transactionName) ||
			NEXT_LOCATION_PAGE_PATH.BOOK_PAGE.includes(transactionName)
		) {
			return 0.05;
		}
		// Confirmation page is medium throughput page
		if (
			NEXT_LOCATION_PAGE_PATH.CONFIRMATION_PAGE.includes(transactionName)
		) {
			return 0.1;
		}
		// These url's are always redirect, so we don't need to measure
		if ('/[lang]/book/[id]'.includes(transactionName)) {
			return 0;
		}
		return 0.3;
	},
	debug: false,
	autoSessionTracking: false,
	ignoreUrls: [/https?:\/\/(www\.)?(localhost|next-deimos)\.com/],
});
