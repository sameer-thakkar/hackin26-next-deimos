import { mockAPICall } from 'Tests/mockServer';

import { getApiBaseUrl } from 'Utils/urlUtils';

export const setupVerifyPaymentHandlerFailure = () => {
	mockAPICall({
		url: `${getApiBaseUrl()}/api/v1/itineraries/:secureId/verify-payment?redirectResult=:redirectResult`,
		method: 'get',
		status: 500,
		response: {},
	});
};

export const setupFailItineraryHandlerSuccess = () => {
	mockAPICall({
		url: `${getApiBaseUrl()}/api/v1/itineraries/:secureId/fail-itinerary?redirectResult=:redirectResult`,
		method: 'post',
		status: 200,
		response: {},
	});
};

export const setupVerifyPaymentHandlerSuccess = () => {
	mockAPICall({
		url: `${getApiBaseUrl()}/api/v1/itineraries/:secureId/verify-payment?redirectResult=:redirectResult`,
		method: 'get',
		status: 200,
		response: { result: true },
	});
};

export const setupConfirmPaymentHandlerFailure = () => {
	mockAPICall({
		url: `${getApiBaseUrl()}/api/v1/itineraries/:secureId/payment/confirm?status=fail`,
		method: 'patch',
		status: 500,
		response: {},
	});
};
