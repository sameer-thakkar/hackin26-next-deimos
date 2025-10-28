/**
 * Prometheus metrics endpoint for Next.js
 *
 * This API route exposes Prometheus metrics in a format that can be scraped
 * by Prometheus or Grafana. It returns default Node.js metrics including:
 * - Process CPU usage
 * - Memory usage (heap, RSS)
 * - Event loop lag
 * - Active handles and requests
 * - Garbage collection stats
 *
 * Access via: GET /metrics (rewritten from /api/metrics)
 */

import type { NextApiRequest, NextApiResponse } from 'next';

import { registry } from '../../src/lib/prometheus';

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse,
) {
	// Only allow GET requests
	if (req.method !== 'GET') {
		res.setHeader('Allow', ['GET']);
		return res.status(405).end(`Method ${req.method} Not Allowed`);
	}

	try {
		// Get metrics in Prometheus format
		const metrics = await registry.metrics();

		// Set appropriate headers for Prometheus
		res.setHeader('Content-Type', registry.contentType);
		res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

		// Send metrics
		return res.status(200).send(metrics);
	} catch (error) {
		return res.status(500).json({ error: 'Failed to generate metrics' });
	}
}
