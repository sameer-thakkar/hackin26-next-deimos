import { NextApiRequest, NextApiResponse } from 'next';

import { sendLog } from 'Server/logger';

import { LOG_CATEGORIES } from 'Constants/constants';

// Proxy api to log error to papertrail from browser
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	return res.json({});

	// eslint-disable-next-line no-unreachable
	if (req.method === 'POST') {
		const errors =
			typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
		errors.forEach((element: any) => {
			let message = element.title;
			if (element.meta) {
				message += `\n${JSON.stringify(element.meta, null, 2)}`;
			}
			sendLog({
				message: message,
				category: LOG_CATEGORIES.CLIENT_EXCEPTION,
				level: element.title?.toLowerCase().includes('error')
					? 'ERROR'
					: 'INFO',
			});
		});

		// eslint-disable-next-line no-unreachable
		res.json({
			success: true,
		});
	}
};

export default handler;
