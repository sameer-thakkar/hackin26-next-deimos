import type { NextApiRequest, NextApiResponse } from 'next';
import { collectDefaultMetrics,register } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics();

export default async function handler(_: NextApiRequest, res: NextApiResponse) {
	res.setHeader('Content-type', register.contentType);
	res.setHeader('Cache-Control', 'no-store');
	res.send(await register.metrics());
}

export const revalidate = 0;
