import type { NextApiRequest, NextApiResponse } from 'next';

import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';

import { SHORTER_CACHE_AGE } from 'Constants/constants';

const getPrismicSlices = async (req: NextApiRequest, res: NextApiResponse) => {
	const { query } = req;
	const { uid, lang } = query as { uid: string; lang: string };

	const slicesData = await getPrismicSlicesForEntity({
		id: uid,
		lang,
		req,
	});

	if (slicesData?.error) {
		res.setHeader('Cache-Control', `max-age=${SHORTER_CACHE_AGE}`);
		return res.status(404).json({ ...slicesData });
	}

	res.setHeader('Cache-Control', `stale-while-revalidate=14400`);
	res.status(200).json({ ...slicesData });
};

export default getPrismicSlices;
