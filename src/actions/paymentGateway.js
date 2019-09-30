import { ActionTypes } from './actions';

export const setPaymentGatewayDetails = (
	cardCheckRequired,
	paymentGateway,
	cardBin,
) => ({
	type: ActionTypes.SET_PAYMENT_GATEWAY_DETAILS,
	payload: {
		cardCheckRequired,
		paymentGateway,
		cardBin,
	},
});
