import { applePayActions } from 'Actions/applePay';

export const applePayStore = (state = {}, action) => {
	const { type } = action;
	switch (type) {
		case applePayActions.REQUEST_AVAILABILITY: {
			return {
			    ...state,
			    'isRequestingAvailability': true
			};
		}
		case applePayActions.RECEIVE_AVAILABILITY: {
			const { isAvailable } = action;
			return {
			    ...state,
			    'isAvailable': isAvailable,
				'isRequestingAvailability': false
			};
		}
		case applePayActions.ERROR_AVAILABILITY: {
			return {
			    ...state,
			    'isRequestingAvailability': false
			};
		}
		default:
			return state;
	}
};
