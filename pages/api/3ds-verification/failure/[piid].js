import * as PaymentUtils from 'Utils/paymentUtils';
import { PAYMENT_FAILURE_MESSAGE, THREE_DS_MESSAGE } from 'Constants/constants';
import Raven from 'raven-js';
import redirectToLandingPage from '../../../../src/html/redirect3DS';
import { init } from '../../../../src/utils/ravenUtils';

export default function handler(req, res) {
	const {
		query: { piid },
	} = req;

	const sessionId = req.query['cko-session-id'];
	const tourGroupId = req.query.tgid;
	PaymentUtils.confirmPayment(piid, sessionId);
	init();
	Raven.captureMessage(THREE_DS_MESSAGE.FAILURE, {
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
