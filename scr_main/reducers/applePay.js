import { applePayActions } from 'Actions/applePay';
import { ApplePayStore } from 'Models/store/applePay';

export const applePayStore = (state = new ApplePayStore({}), action) => {
	const { type } = action;
	switch (type) {
		case applePayActions.REQUEST_AVAILABILITY: {
			return state.set('isRequestingAvailability', true);
		}
		case applePayActions.RECEIVE_AVAILABILITY: {
			const { isAvailable } = action;
			return state
				.set('isAvailable', isAvailable)
				.set('isRequestingAvailability', false);
		}
		case applePayActions.ERROR_AVAILABILITY: {
			return state.set('isRequestingAvailability', false);
		}
		default:
			return state;
	}
};
