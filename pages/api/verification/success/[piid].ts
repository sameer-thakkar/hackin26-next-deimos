import { withSentry } from '@sentry/nextjs';

import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { confirmPayment } from 'Utils/paymentUtils';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

import redirectToLandingPage from '../../../../src/html/redirect3DS';

function handler(req: any, res: any) {
	const {
		query: { piid: secureId },
	} = req;
	const sessionId = req.query['cko-session-id'];
	const status = 'success';
	confirmPayment({ secureId, sessionId, status });
	res.send(
		redirectToLandingPage(
			getBookingFlowUrl({
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
				key: secureId,
				trackConversion: true,
			}),
		),
	);
}

export default withSentry(handler);
