import { wrapApiHandlerWithSentry } from '@sentry/nextjs';

import {
	getBookingFlowUrl,
	getConfirmationPageDeepLink,
} from 'Utils/bookingFlowUtils';
import { confirmPayment } from 'Utils/paymentUtils';

import { BOOKING_FLOW_STAGE, QUERY_PARAM } from 'Constants/constants';

import redirectToLandingPage from '../../../../src/html/redirect3DS';

const appendQueryParam = (urlString: string, key: string, value: string) => {
	try {
		const url = new URL(urlString);

		url.searchParams.append(key, value);

		return url.toString();
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error('Invalid URL provided:', error);
	}
};

async function handler(req: any, res: any) {
	const {
		query: { piid: secureId, source },
	} = req;
	const sessionId = req.query['cko-session-id'];
	const status = 'success';

	const confirmPaymentResponse = await confirmPayment({
		secureId,
		sessionId,
		status,
	});

	if (
		!confirmPaymentResponse?.accepted &&
		confirmPaymentResponse?.failedResponse?.failureUrl &&
		confirmPaymentResponse?.failedResponse?.localizedMessage
	) {
		const finalFailureUrl = appendQueryParam(
			confirmPaymentResponse.failedResponse.failureUrl,
			QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
			confirmPaymentResponse?.failedResponse?.localizedMessage,
		);
		return res.send(redirectToLandingPage(finalFailureUrl));
	}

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
