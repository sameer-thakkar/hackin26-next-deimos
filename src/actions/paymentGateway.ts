import { ActionTypes } from 'Actions/actions';

export const setPaymentGatewayDetails = (
	paymentGatewayInfo: any,
	cardBin: any,
) => ({
	type: ActionTypes.SET_PAYMENT_GATEWAY_DETAILS,

	payload: {
		cardBin,
		paymentGatewayInfo,
	},
});

export const setCustomPaymentFieldValue = (
	paymentMethod: any,
	customFieldId: any,
	value: any,
) => ({
	type: ActionTypes.SET_CUSTOM_PAYMENT_FIELD_VALUE,
	payload: {
		paymentMethod,
		customFieldId,
		value,
	},
});

export const disablePaymentMethod = (paymentMethod: any) => ({
	type: ActionTypes.DISABLE_PAYMENT_METHOD,
	payload: {
		paymentMethod,
	},
});
