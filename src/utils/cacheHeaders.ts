/**
 * Shared Cache-Control helpers for Next.js API routes.
 *
 * The global cache middleware in server.js skips all /api/ and /feapi/
 * routes, so API handlers that want CloudFront caching must set headers
 * themselves. Centralising the rule set here keeps TTLs consistent across
 * routes and makes policy changes a one-file edit.
 */

import type { NextApiResponse } from 'next';

export const API_CACHE_TTL = {
	/** 2xx fresh at CDN — 12 hours */
	SUCCESS_S_MAXAGE: 43200,
	/** Served stale while revalidating (2xx and 3xx/4xx) — 1 day */
	STALE_WHILE_REVALIDATE: 86400,
	/** 2xx served stale on upstream error — 1 day */
	STALE_IF_ERROR: 86400,
	/** 3xx / 4xx fresh at CDN — 4 hours */
	CLIENT_ERROR_S_MAXAGE: 14400,
	/**
	 * 3xx / 4xx served stale on upstream error — 1 hour.
	 * Kept short so a 404→200 publish event surfaces quickly once
	 * origin is healthy again, instead of serving stale 404s for up to
	 * ~28 h if a transient 5xx happens during SWR revalidation.
	 */
	CLIENT_ERROR_STALE_IF_ERROR: 3600,
};

const NO_CACHE = 'private, no-cache, no-store, must-revalidate';

/**
 * Transient 4xx codes that must never be CDN-cached. A brief timeout or
 * rate-limit from upstream would otherwise pin a 4-hour error at the edge
 * and starve recovery traffic from reaching origin.
 */
const TRANSIENT_STATUS_CODES = new Set([408, 429]);

type ApiCacheInput = {
	/** Draft / preview requests must never be CDN-cached */
	isDraft: boolean;
	statusCode: number;
};

export const setApiCacheHeaders = (
	res: NextApiResponse,
	{ isDraft, statusCode }: ApiCacheInput,
) => {
	if (
		isDraft ||
		statusCode >= 500 ||
		TRANSIENT_STATUS_CODES.has(statusCode)
	) {
		res.setHeader('Cache-Control', NO_CACHE);
		return;
	}

	// `max-age=0` forces the browser's private cache to revalidate on every
	// request so a content update is never hidden by a stale local copy;
	// `s-maxage` still lets CloudFront serve the response from the edge.
	if (statusCode >= 200 && statusCode < 300) {
		res.setHeader(
			'Cache-Control',
			`public, max-age=0, s-maxage=${API_CACHE_TTL.SUCCESS_S_MAXAGE}, stale-while-revalidate=${API_CACHE_TTL.STALE_WHILE_REVALIDATE}, stale-if-error=${API_CACHE_TTL.STALE_IF_ERROR}`,
		);
		return;
	}

	// 3xx and 4xx
	res.setHeader(
		'Cache-Control',
		`public, max-age=0, s-maxage=${API_CACHE_TTL.CLIENT_ERROR_S_MAXAGE}, stale-while-revalidate=${API_CACHE_TTL.STALE_WHILE_REVALIDATE}, stale-if-error=${API_CACHE_TTL.CLIENT_ERROR_STALE_IF_ERROR}`,
	);
};
