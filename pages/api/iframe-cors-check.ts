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

	try {
		const response = await fetch(url as string, {
			method: 'HEAD',
		});
		const headers = response.headers;
		const canEmbed = checkIframeEmbedValid(headers, origin);
		return res.status(200).json({ canEmbed });
	} catch (error) {
		return res.status(500).json({
			error: 'Failed to fetch URL',
			details: error,
		});
	}
}
