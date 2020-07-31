import {
	errorApplePayAvailability,
	receiveApplePayAvailability,
	requestApplePayAvailability,
} from 'Actions/applePay';
import { fetchStripeApplePayAvailability } from 'Utils/stripeUtils';

export const checkApplePayAvailability = () => dispatch => {
	dispatch(requestApplePayAvailability());
	return fetchStripeApplePayAvailability()
		.then(isAvailable => dispatch(receiveApplePayAvailability(isAvailable)))
		.catch(() => dispatch(errorApplePayAvailability()));
};
