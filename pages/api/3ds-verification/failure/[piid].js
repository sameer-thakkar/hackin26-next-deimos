import * as PaymentUtils from 'Utils/paymentUtils';
import { PAYMENT_FAILURE_MESSAGE, THREE_DS_MESSAGE } from 'Constants/constants';
import * as Sentry from '@sentry/browser';
import redirectToLandingPage from 'src/html/redirect3DS';
import { initSentry } from 'src/utils/sentryUtils';

export default function handler(req, res) {
	const {
		query: { piid },
	} = req;

	const sessionId = req.query['cko-session-id'];
	const tourGroupId = req.query.tgid;
	const status = 'fail';
	PaymentUtils.confirmPayment(piid, sessionId, status);
	initSentry();
	Sentry.captureMessage(THREE_DS_MESSAGE.FAILURE, {
		extra: {
			piid,
			sessionId,
			tourGroupId,
		},
	});
	res.send(
		redirectToLandingPage(
			`/book/${tourGroupId}?sourcePiid=${piid}&errorMessage=${encodeURIComponent(
				PAYMENT_FAILURE_MESSAGE,
			)}`,
		),
	);
}
