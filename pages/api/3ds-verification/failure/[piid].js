/* Node Modules */
import { withSentry } from '@sentry/nextjs';

/* Constants */
import { PAYMENT_FAILURE_MESSAGE } from 'Constants/constants';
import redirectToLandingPage from '../../../../src/html/redirect3DS';

/* Utils */
import { confirmPayment } from 'Utils/paymentUtils';

function handler(req, res) {
	const {
		query: { piid },
	} = req;

	const sessionId = req.query['cko-session-id'];
	const tourGroupId = req.query.tgid;
	const status = 'fail';
	confirmPayment(piid, sessionId, status);
	res.send(
		redirectToLandingPage(
			`/book/${tourGroupId}?sourcePiid=${piid}&errorMessage=${encodeURIComponent(
				PAYMENT_FAILURE_MESSAGE,
			)}`,
		),
	);
}

export default withSentry(handler);
