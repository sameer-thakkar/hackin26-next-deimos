import { NextApiRequest, NextApiResponse } from 'next';
import { wrapApiHandlerWithSentry } from '@sentry/nextjs';

import fetchWrapper from 'Utils/fetchWrapper';

async function handler(req: NextApiRequest, res: NextApiResponse) {
	const { token }: { token?: string } = req.query;
	const resp = await fetchWrapper(
		`https://recaptchaenterprise.googleapis.com/v1/projects/headout-platform/assessments?key=${process.env.RECAPTCHA_SECRET_KEY}`,
		{
			method: 'POST',
			body: JSON.stringify({
				event: {
					token,
					expectedAction: 'USER_ACTION',
					siteKey: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
				},
			}),
		},
	);
	const data = await resp.json();

	res.json(data);
}

export default wrapApiHandlerWithSentry(handler, '/api/recaptcha-verify/');
