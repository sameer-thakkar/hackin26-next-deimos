import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const paymentGatewayStore = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.SET_PAYMENT_GATEWAY_DETAILS: {
			const { paymentGatewayInfo, cardBin = 'default' } = action.payload;
			const {
				cardCheckRequired,
				paymentGateway,
				...otherInfo
			} = paymentGatewayInfo;
			let paymentGatewayDetails = new Map(otherInfo);
			if (cardBin === 'default') {
				paymentGatewayDetails = paymentGatewayDetails.set(
					'cardCheckRequired',
					cardCheckRequired,
				);
			}
			return state.merge(
				paymentGatewayDetails.setIn(
					['paymentGateway', String(cardBin)],
					paymentGateway,
				),
			);
		}
		case ActionTypes.SET_CUSTOM_PAYMENT_FIELD_VALUE: {
			const { paymentMethod, customFieldId, value } = action.payload;
			return state.setIn(
				['customPaymentFieldValues', paymentMethod, customFieldId],
				value,
			);
		}
		default:
			return state;
	}
};
