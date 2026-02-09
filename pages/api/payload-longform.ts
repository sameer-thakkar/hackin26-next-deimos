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

import { sendCoralogixLog } from 'Utils/coralogix/log';
import fetch from 'Utils/fetchWrapper';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	if (req.method !== 'GET') {
		return res.status(405).json({ error: 'Method not allowed' });
	}

	try {
		const { uid, draft, lang } = req.query;

		if (!uid || typeof uid !== 'string') {
			return res.status(400).json({ error: 'uid is required' });
		}

		const baseUrl = process.env.PAYLOAD_API_URL;
		const headers = {
			Authorization: `users API-Key ${process.env.PAYLOAD_API_KEY}`,
		};

		const params = new URLSearchParams();
		if (draft === 'true') params.append('draft', 'true');
		if (lang && typeof lang === 'string') params.append('locale', lang);

		const endpoint = `${baseUrl}/ho/collections/headout-pages/uid/${uid}${
			params.toString() ? `?${params.toString()}` : ''
		}`;

		const response = await fetch(endpoint, { headers });

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		const data = await response.json();

		res.status(200).json({ payloadData: data });
	} catch (e) {
		sendCoralogixLog({
			title: 'Payload LFC API Proxy Error',
			severity: LOG_LEVELS.ERROR as keyof typeof LOG_LEVELS,
			methodName: 'payloadLongformHandler',
			category: LOG_CATEGORIES.API_ERROR,
			metaData: {
				error: e,
				requestQuery: req.query,
			},
		});

		res.status(500).send(e);
	}
};

export default handler;
