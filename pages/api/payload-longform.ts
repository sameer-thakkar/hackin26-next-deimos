/**
 * Payload CMS LFC API Proxy
 *
 * This API route acts as a server-side proxy to fetch longform content
 * from Payload CMS (Arceus). This avoids CORS issues when fetching from
 * the client-side and keeps the API key secure on the server.
 *
 * Query parameters:
 * - uid: (required) Unique identifier for the headout page
 * - draft: (optional) Whether to fetch draft content
 * - lang: (optional) Language code for localization
 */

import type { NextApiRequest, NextApiResponse } from 'next';

import { setApiCacheHeaders } from 'Utils/cacheHeaders';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import fetch from 'Utils/fetchWrapper';
import { getPayloadLangCode } from 'Utils/localizationUtils';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	const isDraft = req.query.draft === 'true';

	if (req.method !== 'GET') {
		setApiCacheHeaders(res, { isDraft: false, statusCode: 405 });
		return res.status(405).json({ error: 'Method not allowed' });
	}

	try {
		const { uid, draft, lang } = req.query;

		if (!uid || typeof uid !== 'string') {
			setApiCacheHeaders(res, { isDraft, statusCode: 400 });
			return res.status(400).json({ error: 'uid is required' });
		}

		const baseUrl = process.env.PAYLOAD_API_URL;
		const apiKey = process.env.PAYLOAD_API_KEY;

		if (!baseUrl || !apiKey) {
			setApiCacheHeaders(res, { isDraft, statusCode: 500 });
			return res
				.status(500)
				.json({ error: 'Server configuration error; missing secrets' });
		}

		const headers = {
			Authorization: `users API-Key ${apiKey}`,
		};

		const params = new URLSearchParams();
		if (draft === 'true') {
			params.append('draft', 'true');
			params.append('bypassCache', 'true');
		}
		if (lang && typeof lang === 'string')
			params.append('locale', getPayloadLangCode(lang));

		const endpoint = `${baseUrl}/ho/collections/headout-pages/uid/${uid}${
			params.toString() ? `?${params.toString()}` : ''
		}`;

		const response = await fetch(endpoint, { headers });

		if (!response.ok) {
			const { status, statusText } = response;

			sendCoralogixLog({
				title: 'Payload LFC API Proxy Error',
				severity: LOG_LEVELS.ERROR as keyof typeof LOG_LEVELS,
				methodName: 'payloadLongformHandler',
				category: LOG_CATEGORIES.API_ERROR,
				metaData: {
					status,
					statusText,
					error: statusText,
					requestQuery: req.query,
					endpoint,
				},
			});

			setApiCacheHeaders(res, { isDraft, statusCode: status });
			return res.status(status).json({
				error: `Upstream API error: ${statusText}`,
			});
		}

		const data = await response.json();

		setApiCacheHeaders(res, { isDraft, statusCode: 200 });
		res.status(200).json({ payloadData: data });
	} catch (e) {
		const error = e as Error & { status?: number };

		sendCoralogixLog({
			title: 'Payload LFC API Proxy Error',
			severity: LOG_LEVELS.ERROR as keyof typeof LOG_LEVELS,
			methodName: 'payloadLongformHandler',
			category: LOG_CATEGORIES.API_ERROR,
			metaData: {
				error: error.message || String(error),
				stack: error.stack,
				requestQuery: req.query,
			},
		});

		const statusCode = error.status || 500;
		// Always no-cache for unexpected errors; error.status is untyped and
		// could be a transient 4xx (e.g. 429) we don't want the CDN to pin.
		setApiCacheHeaders(res, { isDraft, statusCode: 500 });
		res.status(statusCode).json({
			error: error || 'Internal server error',
		});
	}
};

export default handler;
