import redirectToLandingPage from 'src/html/redirect3DS';

import {
	getBookingFlowUrl,
	getConfirmationPageDeepLink,
} from 'Utils/bookingFlowUtils';
import { getManageBookingUrl } from 'Utils/bookingUtils';
import { confirmPayment } from 'Utils/paymentUtils';

import { triggerItineraryRequest } from 'Thunks/itinerary';

import {
	BOOKING_FLOW_STAGE,
	POST_PAYMENT_REDIRECTION_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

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
		query: { piid: secureId, source, redirect },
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

	if (redirect === POST_PAYMENT_REDIRECTION_TYPE.MANAGE_BOOKING) {
		const itineraryDetails = await triggerItineraryRequest(secureId);
		const redirectUrl = getManageBookingUrl({ itineraryDetails });
		return res.send(redirectToLandingPage(redirectUrl));
	}

	let confirmationUrl = getBookingFlowUrl({
		stage: BOOKING_FLOW_STAGE.CONFIRMATION,
		key: secureId,
		trackConversion: true,
		showPaymentDetails: true,
	});
	if (source === 'IOS') {
		confirmationUrl = getConfirmationPageDeepLink(secureId);
	}
	res.send(redirectToLandingPage(confirmationUrl));
}

export default handler;
