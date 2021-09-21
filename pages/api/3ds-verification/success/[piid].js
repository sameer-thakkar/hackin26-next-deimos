/* Node Modules */
import { withSentry } from '@sentry/nextjs';

/* Utils */
import { confirmPayment } from 'Utils/paymentUtils';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import redirectToLandingPage from '../../../../src/html/redirect3DS';

/* Constants */
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

function handler(req, res) {
	const {
		query: { piid },
	} = req;

	const sessionId = req.query['cko-session-id'];
	const status = 'success';
	confirmPayment(piid, sessionId, status);
	res.send(
		redirectToLandingPage(
			getBookingFlowUrl({
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
				key: piid,
				trackConversion: true,
			}),
		),
	);
}

export default withSentry(handler);
