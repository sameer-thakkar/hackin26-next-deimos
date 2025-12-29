import tracer from 'dd-trace';

import { isServer } from 'Utils/envUtils';

/**
 * Adds custom tags to the current Datadog APM trace span
 * This is used to track Next.js pathname and other route-specific metadata
 */
export const addDatadogTags = (tags: Record<string, string | number>) => {
	if (!isServer()) {
		return;
	}

	try {
		// eslint-disable-next-line @typescript-eslint/no-var-requires
		const tracer = require('dd-trace');
		const span = tracer.scope().active();

		if (span) {
			Object.entries(tags).forEach(([key, value]) => {
				span.setTag(key, value);
			});
		}
	} catch (error) {
		// Silently fail if dd-trace is not available or if there's an error
		// This prevents the app from crashing if Datadog is not properly configured
	}
};

/**
 * Sets the Next.js pathname as a Datadog tag
 * @param pathname - The Next.js pathname (e.g., '/book/[id]')
 * @param asPath - The actual URL path (e.g., '/book/12345')
 */
export const setDatadogPathname = (pathname: string, asPath?: string) => {
	const tags: Record<string, string> = {
		'nextjs.pathname': pathname,
	};

	if (asPath) {
		tags['nextjs.route'] = asPath;
	}

	addDatadogTags(tags);
};

/**
 * Sets custom Datadog tags for the current page context
 * @param pageContext - Object containing page-specific metadata
 */
export const setDatadogPageContext = (pageContext: {
	pageType?: string;
	cityCode?: string;
	language?: string;
	currencyCode?: string;
	isBot?: boolean;
	deviceType?: string;
}) => {
	const tags: Record<string, string | number> = {};

	if (pageContext.pageType) {
		tags['page.type'] = pageContext.pageType;
	}
	if (pageContext.cityCode) {
		tags['page.city'] = pageContext.cityCode;
	}
	if (pageContext.language) {
		tags['page.language'] = pageContext.language;
	}
	if (pageContext.currencyCode) {
		tags['page.currency'] = pageContext.currencyCode;
	}
	if (pageContext.isBot !== undefined) {
		tags['request.is_bot'] = pageContext.isBot ? 'true' : 'false';
	}
	if (pageContext.deviceType) {
		tags['request.device_type'] = pageContext.deviceType;
	}

	addDatadogTags(tags);
};

/**
 * Sends a custom metric to Datadog
 * @param metricName - The name of the metric (e.g., 'page.error.5xx')
 * @param value - The value to increment by (default: 1)
 * @param tags - Optional tags to attach to the metric (e.g., ['status:500', 'path:/home'])
 */
export const sendDatadogMetric = (
	metricName: string,
	value: number = 1,
	tags?: string[],
) => {
	if (!isServer()) {
		return;
	}

	try {
		const dogstatsd = tracer.dogstatsd;

		if (dogstatsd) {
			dogstatsd.increment(metricName, value, tags);
		}
	} catch (error) {
		// Silently fail if dd-trace is not available or if there's an error
		// This prevents the app from crashing if Datadog is not properly configured
	}
};
