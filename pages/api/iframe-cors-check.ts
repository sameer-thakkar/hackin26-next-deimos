import type { NextApiRequest, NextApiResponse } from 'next';

import { checkIframeEmbedValid } from 'Utils/gen';

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse,
) {
	const { url, origin } = req.query;
	if (!url) {
		return res.status(400).json({ error: 'URL parameter is required' });
	}

	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), 5000);

	try {
		const response = await fetch(url as string, {
			method: 'HEAD',
			signal: controller.signal,
		});

		clearTimeout(timeoutId);

		if (!response.ok) {
			return res.status(404).json({ error: 'URL not found' });
		}

		const headers = response.headers;
		const canEmbed = checkIframeEmbedValid(headers, origin);
		return res.status(200).json({ canEmbed });
	} catch (error: any) {
		clearTimeout(timeoutId);
		if (error?.name === 'AbortError') {
			return res.status(408).json({
				error: `Request to ${url} timed out`,
				canEmbed: false,
			});
		}

		if (
			error instanceof TypeError &&
			error.message.toLowerCase().includes('failed to parse url')
		) {
			return res.status(400).json({
				error: `Invalid URL: ${url}`,
				details: error,
			});
		}
		return res.status(500).json({
			error: `Failed to fetch URL: ${url}`,
			details: error,
		});
	}
}
