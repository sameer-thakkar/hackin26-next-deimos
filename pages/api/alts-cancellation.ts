import { NextApiRequest, NextApiResponse } from 'next';
import fetch from 'Utils/fetchWrapper';

import { ALTS_CANCELLATION_SLACK_CHANNEL_ID } from 'Constants/constants';
import { getPostRequest, getPutRequest } from 'Utils/fetchUtils';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	try {
		const { query, body } = req;
		if (req.method == 'GET') {
			const { bookingId } = query || {};
			fetch(
				`https://script.google.com/macros/s/AKfycbzv0Avj1kQYu6byL-iZZZLDHrXveS1kXLCRilh-o-AMg2xvkpDigHkjg_yzRM3oIFFC/exec?booking_id=${bookingId}`,
			)
				.then(r => r.json())
				.then(response => res.send(response?.result));
		} else {
			const { bookingId, zendeskId } = JSON.parse(body);
			const messageBirdRequestBody = {
				booking_id: bookingId,
				zendesk_ticket_id: zendeskId,
			};
			const messageBirdRequest = getPostRequest(messageBirdRequestBody);
			await fetch(
				'https://flows.messagebird.com/flows/f94a516b-92f5-4ba0-b3fc-501906c396b5/invoke',
				messageBirdRequest,
			);

			res.json({
				success: true,
			});
		}
	} catch (e) {
		res.status(500).send(e);
	}
};

export default handler;
