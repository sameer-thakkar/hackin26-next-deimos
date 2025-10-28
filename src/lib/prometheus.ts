/**
 * Prometheus metrics registry
 *
 * This module initializes the Prometheus client and sets up default metrics.
 * It's designed to work with Next.js serverless functions and avoids
 * initialization issues by using a singleton pattern.
 */

import { collectDefaultMetrics, Registry } from 'prom-client';

// Use a global variable to ensure we only create one registry
// This prevents multiple registries in development with hot reloading
declare global {
	// eslint-disable-next-line no-var
	var __prometheusRegistry: Registry | undefined;
}

/**
 * Get or create the Prometheus registry singleton
 */
const getRegistry = (): Registry => {
	if (!global.__prometheusRegistry) {
		const registry = new Registry();

		// Collect default metrics (CPU, memory, event loop, etc.)
		collectDefaultMetrics({
			register: registry,
		});

		global.__prometheusRegistry = registry;
	}

	return global.__prometheusRegistry;
};

/**
 * Export the registry for use in API routes and other modules
 */
export const registry = getRegistry();
