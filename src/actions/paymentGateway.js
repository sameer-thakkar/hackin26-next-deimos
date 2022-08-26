import { ActionTypes } from 'Actions/actions';

export const setPaymentGatewayDetails = (paymentGatewayInfo, cardBin) => ({
	type: ActionTypes.SET_PAYMENT_GATEWAY_DETAILS,
	payload: {
		cardBin,
		paymentGatewayInfo,
	},
});

export const setCustomPaymentFieldValue = (
	paymentMethod,
	customFieldId,
	value,
) => ({
	type: ActionTypes.SET_CUSTOM_PAYMENT_FIELD_VALUE,
	payload: {
		paymentMethod,
		customFieldId,
		value,
	},
});

export const disablePaymentMethod = paymentMethod => ({
	type: ActionTypes.DISABLE_PAYMENT_METHOD,
	payload: {
		paymentMethod,
	},
});
