import { NextApiRequest, NextApiResponse } from 'next';
import fetch from 'Utils/fetchWrapper';

import { ALTS_CANCELLATION_SLACK_CHANNEL_ID } from 'Constants/constants';
import { getPostRequest, getPutRequest } from 'Utils/fetchUtils';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	try {
		const { body } = req;
		const { bookingId, zendeskId } = JSON.parse(body);

		const slackRequestBody = {
			channel: ALTS_CANCELLATION_SLACK_CHANNEL_ID,
			text: `<!channel> ${bookingId} - Please cancel & refund asap. Guest did not opt for alternative slots.`,
		};
		const slackRequestHeaders = {
			Authorization: `Bearer ${process.env.ALT_CANCEL_SLACK_BOT_TOKEN}`,
		};
		const slackRequest = getPostRequest(
			slackRequestBody,
			slackRequestHeaders,
		);
		await fetch('https://slack.com/api/chat.postMessage', slackRequest);

		const zendeskRequestBody = {
			ticket: {
				additional_tags: ['wa_sent'],
				comment: {
					public: false,
					html_body:
						'Guest opted for refund. Please cancel & refund asap.',
				},
			},
		};
		const zendeskRequestHeaders = {
			Authorization: `Basic ${process.env.ZENDESK_API_TOKEN}`,
		};
		const zendeskRequest = getPutRequest(
			zendeskRequestBody,
			zendeskRequestHeaders,
		);
		await fetch(
			`https://headout.zendesk.com/api/v2/tickets/update_many.json?ids=${zendeskId}`,
			zendeskRequest,
		);

		res.json({
			success: true,
		});
	} catch (e) {
		res.status(500).send(e);
	}
};

export default handler;
