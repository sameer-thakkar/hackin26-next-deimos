import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const paymentGatewayStore = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.SET_PAYMENT_GATEWAY_DETAILS: {
			const {
				cardCheckRequired,
				paymentGateway,
				cardBin = 'default',
			} = action.payload;
			let paymentGatewayDetails = new Map({});
			if (cardBin === 'default') {
				paymentGatewayDetails = paymentGatewayDetails.set(
					'cardCheckRequired',
					cardCheckRequired,
				);
			}
			return state.merge(
				paymentGatewayDetails.setIn(
					[String(cardBin), 'paymentGateway'],
					paymentGateway,
				),
			);
		}
		default:
			return state;
	}
};
