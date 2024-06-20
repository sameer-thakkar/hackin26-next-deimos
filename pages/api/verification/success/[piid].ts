import { wrapApiHandlerWithSentry } from '@sentry/nextjs';

import {
	getBookingFlowUrl,
	getConfirmationPageDeepLink,
} from 'Utils/bookingFlowUtils';
import { confirmPayment } from 'Utils/paymentUtils';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

import redirectToLandingPage from '../../../../src/html/redirect3DS';

function handler(req: any, res: any) {
	const {
		query: { piid: secureId, source },
	} = req;
	const sessionId = req.query['cko-session-id'];
	const status = 'success';
	confirmPayment({ secureId, sessionId, status });
	let confirmationUrl = getBookingFlowUrl({
		stage: BOOKING_FLOW_STAGE.CONFIRMATION,
		key: secureId,
		trackConversion: true,
	});
	if (source === 'IOS') {
		confirmationUrl = getConfirmationPageDeepLink(secureId);
	}
	res.send(redirectToLandingPage(confirmationUrl));
}

export default wrapApiHandlerWithSentry(
	handler,
	'/api/verification/success/[piid]',
);
