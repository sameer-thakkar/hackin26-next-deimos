/**
 * Omniscient Web Vitals Integration Utilities
 *
 * This module provides utilities for sending web vitals data to the Omniscient
 * monitoring server. Omniscient collects Core Web Vitals metrics and exports
 * them to Prometheus for monitoring real user performance.
 */

import { isServer } from 'Utils/envUtils';

/**
 * Web Vitals payload structure matching Omniscient's expected format
 * Based on: omniscient/pkg/handlers/webvitals/webvitals.go
 */
export interface OmniscientWebVitalsPayload {
	// Required fields
	event: string; // Should be "Web Vitals Captured"
	browser: string; // Browser name (e.g., "Chrome", "Safari", "Firefox")
	platform: string; // Platform type ("desktop", "mobile", "tablet")
	pageType: string; // Page type from redux store (e.g., "home", "product", "checkout")
	mbType: string; // Root domain / microbrand (e.g., "headout.com", "musement.com")

	// Optional labels
	appVersion?: string; // Application release version (e.g., "1.2.3")

	// Optional nullable metrics (all in milliseconds except CLS)
	fcp?: number | null; // First Contentful Paint
	lcp?: number | null; // Largest Contentful Paint
	cls?: number | null; // Cumulative Layout Shift (score, not ms)
	fid?: number | null; // First Input Delay
	inp?: number | null; // Interaction to Next Paint
	inpElement?: string | null; // Element associated with INP
	inpEvent?: string | null; // Event type for INP
	ttfb?: number | null; // Time to First Byte
	hydrationTime?: number | null; // React/framework hydration time
	beforeHydrationTime?: number | null; // Time before hydration
}

/**
 * Sends web vitals data to Omniscient server
 *
 * Uses navigator.sendBeacon() when available for guaranteed delivery even if the user
 * navigates away. Falls back to fetch() for browsers that don't support sendBeacon.
 *
 * sendBeacon() advantages:
 * - Guaranteed delivery even on page unload/navigation
 * - Non-blocking (doesn't delay page transitions)
 * - Optimized for analytics use cases
 * - No CORS preflight for simple requests
 *
 * Error handling strategy:
 * - Logs errors only in development mode
 * - Never throws exceptions
 * - Fire-and-forget approach (doesn't wait for response)
 * - Silently fails if Omniscient server is unavailable
 *
 * @param payload - Web vitals data matching Omniscient's expected format
 */
export const sendWebVitalsToOmniscient = (
	payload: OmniscientWebVitalsPayload,
): void => {
	// Skip if running on server
	if (isServer()) {
		if (process.env.NODE_ENV === 'development') {
			// eslint-disable-next-line no-console
			console.log('[Omniscient] Skipped: Running on server');
		}
		return;
	}

	// Skip if Omniscient URL is not configured
	const omniscientUrl = process.env.NEXT_PUBLIC_OMNISCIENT_URL;
	if (!omniscientUrl) {
		return;
	}

	const url = `${omniscientUrl}/api/v1/web-vitals`;
	const data = JSON.stringify(payload);

	try {
		// For localhost development, use fetch() instead of sendBeacon() to avoid CORS issues
		// sendBeacon() can have CORS complications with application/json content-type
		const isLocalhost = omniscientUrl.includes('localhost');

		if (navigator.sendBeacon && !isLocalhost) {
			// sendBeacon for production - guaranteed delivery
			navigator.sendBeacon(
				url,
				new Blob([data], { type: 'application/json' }),
			);
		} else {
			// Use fetch for localhost or as fallback
			fetch(url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: data,
				credentials: 'omit',
				// keepalive ensures request completes even if page unloads
				keepalive: true,
			});
		}
	} catch (error) {
		// Catch any synchronous errors (e.g., Blob creation failure)
	}
};
