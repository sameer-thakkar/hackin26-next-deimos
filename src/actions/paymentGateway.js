import { ActionTypes } from 'Actions/actions';

export const setPaymentGatewayDetails = (paymentGatewayInfo, cardBin) => ({
	type: ActionTypes.SET_PAYMENT_GATEWAY_DETAILS,
	payload: {
		cardBin,
		paymentGatewayInfo,
	},
});
