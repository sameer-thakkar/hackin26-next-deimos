import PaymentUtils from 'Utils/paymentUtils';
import {
	errorApplePayAvailability,
	receiveApplePayAvailability,
	requestApplePayAvailability,
} from 'Actions/applePay';

export const checkApplePayAvailability = paymentGateway => dispatch => {
	dispatch(requestApplePayAvailability());
	return PaymentUtils.fetchApplePayAvailability(paymentGateway)
		.then(isAvailable => dispatch(receiveApplePayAvailability(isAvailable)))
		.catch(() => dispatch(errorApplePayAvailability()));
};
