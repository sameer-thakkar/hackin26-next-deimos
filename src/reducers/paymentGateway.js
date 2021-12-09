import { ActionTypes } from 'Actions/actions';

export const paymentGatewayStore = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.SET_PAYMENT_GATEWAY_DETAILS: {
			const { paymentGatewayInfo, cardBin = 'default' } = action.payload;
			const {
				cardCheckRequired,
				paymentGateway,
				...otherInfo
			} = paymentGatewayInfo;
			let paymentGatewayDetails = otherInfo;
			if (cardBin === 'default') {
				paymentGatewayDetails = {
					...paymentGatewayDetails,
					cardCheckRequired: cardCheckRequired,
				};
			}
			return {
				...state,
				paymentGatewayDetails: {
					...paymentGatewayDetails,

					paymentGateway: {
						...paymentGatewayDetails['paymentGateway'],
						[String(cardBin)]: paymentGateway,
					},
				},
			};
		}
		case ActionTypes.SET_CUSTOM_PAYMENT_FIELD_VALUE: {
			const { paymentMethod, customFieldId, value } = action.payload;
			return {
				...state,
				customPaymentFieldValues: {
					...state?.['customPaymentFieldValues'],
					[paymentMethod]: {
						...state?.['customPaymentFieldValues']?.[paymentMethod],
						[customFieldId]: value,
					},
				},
			};
		}
		default:
			return state;
	}
};
