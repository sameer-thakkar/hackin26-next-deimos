import { NextApiRequest, NextApiResponse } from 'next';

// Proxy api to log error to papertrail from browser
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	if (req.method === 'POST') {
		const Papertrail = await import('Server/papertrail');
		const errors = req.body;
		errors.forEach(element => {
			Papertrail.default.logError(
				`[Capture exception] [${element.title}]`,
				JSON.stringify(element.err),
			);
		});

		res.json({
			success: true,
		});
	}
};

export default handler;
