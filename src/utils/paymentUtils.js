import cardValidator from 'card-validator';
import fetch from './fetchWrapper';
import LogUtils from './logUtils';
import { getPatchRequest } from './fetchUtils';
import { getApiBaseUrl } from './urlUtils';
import {
	fetchStripeApplePayAvailability,
	fetchStripeToken,
	loadStripeLibrary,
	removeStripeLoadListener,
} from './stripeUtils';
import {
	fetchCheckoutToken,
	loadCheckoutLibrary,
	removeCheckoutLoadListener,
} from './checkoutUtils';
import { PAYMENT_GATEWAY_TYPE } from 'Constants/constants';

class PaymentUtils {
	static fetchPaymentToken(bookingRequest) {
		const { paymentGatewayType } = bookingRequest;
		switch (paymentGatewayType) {
			case PAYMENT_GATEWAY_TYPE.CHECKOUT: {
				return fetchCheckoutToken(bookingRequest);
			}
			case PAYMENT_GATEWAY_TYPE.STRIPE:
				return fetchStripeToken(bookingRequest);
			default:
				return Promise.reject(
					new Error(
						'Oops! Some Error Occurred. Try reloading the page',
					),
				);
		}
	}

	static identifyCardProvider(number) {
		// visa
		let re = new RegExp('^4');
		if (number.match(re) != null) return 'visa';

		// Mastercard
		// Updated for Mastercard 2017 BINs expansion
		if (
			/^(5[1-5][0-9]{14}|2(22[1-9][0-9]{12}|2[3-9][0-9]{13}|[3-6][0-9]{14}|7[0-1][0-9]{13}|720[0-9]{12}))$/.test(
				number,
			)
		)
			return 'mastercard';

		// AMEX
		re = new RegExp('^3[47]');
		if (number.match(re) != null) return 'amex';

		// Discover
		re = new RegExp(
			'^(6011|622(12[6-9]|1[3-9][0-9]|[2-8][0-9]{2}|9[0-1][0-9]|92[0-5]|64[4-9])|65)',
		);
		if (number.match(re) != null) return 'discover';

		// Diners
		re = new RegExp('^36');
		if (number.match(re) != null) return 'diners';

		// Diners - Carte Blanche
		re = new RegExp('^30[0-5]');
		if (number.match(re) != null) return 'diners';

		// JCB
		re = new RegExp('^35(2[89]|[3-8][0-9])');
		if (number.match(re) != null) return 'jcb';

		// Visa Electron
		re = new RegExp('^(4026|417500|4508|4844|491(3|7))');
		if (number.match(re) != null) return 'visa';

		return '';
	}

	static fetchApplePayAvailability(paymentGatewayType) {
		switch (paymentGatewayType) {
			case PAYMENT_GATEWAY_TYPE.CHECKOUT:
				return Promise.resolve(false);
			case PAYMENT_GATEWAY_TYPE.STRIPE:
				return fetchStripeApplePayAvailability();
			default:
				return Promise.resolve(false);
		}
	}

	static loadPaymentGateway(
		paymentGatewayType,
		paymentGatewayKey,
		onLoadListener,
	) {
		switch (paymentGatewayType) {
			case PAYMENT_GATEWAY_TYPE.CHECKOUT:
				loadCheckoutLibrary(onLoadListener);
				break;
			case PAYMENT_GATEWAY_TYPE.STRIPE:
				loadStripeLibrary(onLoadListener, paymentGatewayKey);
				break;
			default:
				LogUtils.error(
					new Error(`Unknown Payment Gateway ${paymentGatewayType}`),
				);
		}
	}

	static removeLoadListener(paymentGatewayType, listener) {
		switch (paymentGatewayType) {
			case PAYMENT_GATEWAY_TYPE.CHECKOUT:
				removeCheckoutLoadListener(listener);
				break;
			case PAYMENT_GATEWAY_TYPE.STRIPE:
				removeStripeLoadListener(listener);
				break;
			default:
				LogUtils.error(
					new Error(`Unknown Payment Gateway ${paymentGatewayType}`),
				);
		}
	}

	// Luhn's algo to check credit card validity
	static isValidCardNo(cardNo) {
		return cardValidator.number(cardNo).isValid;
	}

	static confirmPayment(secureId, sessionId) {
		const requestData = getPatchRequest({ sessionId });
		return fetch(
			`${getApiBaseUrl()}/api/v1/itineraries/${secureId}/payment/confirm`,
			requestData,
		);
	}
}

export default PaymentUtils;
