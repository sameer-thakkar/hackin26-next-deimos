import fetch from './fetchWrapper';
import { getPatchRequest } from './fetchUtils';
import { PAYMENT_GATEWAYS } from 'Constants/constants';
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
import LogUtils from './logUtils';
import ProductUtils from './productUtils';

import cardValidator from 'card-validator';
import { getApiBaseUrl } from 'Utils/urlUtils';

class PaymentUtils {
	static fetchPaymentToken(bookingRequest) {
		const { paymentGateway } = bookingRequest;
		switch (paymentGateway) {
			case PAYMENT_GATEWAYS.CHECKOUT.UAE:
			case PAYMENT_GATEWAYS.CHECKOUT.DEFAULT: {
				return fetchCheckoutToken(bookingRequest);
			}
			case PAYMENT_GATEWAYS.STRIPE:
				return fetchStripeToken(bookingRequest);
			default:
				return Promise.reject(
					new Error(
						'Oops! Some Error Occurred. Try reloading the page',
					),
				);
		}
	}

	static fetchMicroauthPaymentToken(bookingRequest, paymentInfo) {
		const modifiedBookingRequest = PaymentUtils.getModifiedBookingRequest(
			bookingRequest,
			paymentInfo,
		);
		return PaymentUtils.fetchPaymentToken(modifiedBookingRequest);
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

	static fetchApplePayAvailability(paymentGateway) {
		switch (paymentGateway) {
			case PAYMENT_GATEWAYS.CHECKOUT.UAE:
			case PAYMENT_GATEWAYS.CHECKOUT.DEFAULT:
				return Promise.resolve(false);
			case PAYMENT_GATEWAYS.STRIPE:
				return fetchStripeApplePayAvailability();
			default:
				return Promise.resolve(false);
		}
	}

	static loadPaymentGateway(paymentGateway, onLoadListener) {
		switch (paymentGateway) {
			case PAYMENT_GATEWAYS.CHECKOUT.UAE:
			case PAYMENT_GATEWAYS.CHECKOUT.DEFAULT:
				loadCheckoutLibrary(onLoadListener);
				break;
			case PAYMENT_GATEWAYS.STRIPE:
				loadStripeLibrary(onLoadListener);
				break;
			default:
				LogUtils.error(
					new Error(`Unknown Payment Gateway ${paymentGateway}`),
				);
		}
	}

	static removeLoadListener(paymentGateway, listener) {
		switch (paymentGateway) {
			case PAYMENT_GATEWAYS.CHECKOUT.UAE:
			case PAYMENT_GATEWAYS.CHECKOUT.DEFAULT:
				removeCheckoutLoadListener(listener);
				break;
			case PAYMENT_GATEWAYS.STRIPE:
				removeStripeLoadListener(listener);
				break;
			default:
				LogUtils.error(
					new Error(`Unknown Payment Gateway ${paymentGateway}`),
				);
		}
	}

	// Luhn's algo to check credit card validity
	static isValidCardNo(cardNo) {
		return cardValidator.number(cardNo).isValid;
	}

	/*
	 * The user is charged in their card currency for microauth, which can be any currency.
	 * However, CHECKOUT_UAE account only accepts AED.
	 * This is why we use CHECKOUT_DEFAULT as gateway to fetch the microauth token if the tour currency is AED but the user's card currency is not.
	 */
	static getModifiedBookingRequest(bookingRequest, paymentInfo) {
		const { product } = bookingRequest;
		const { country: cardCountryCode } = paymentInfo;
		const countryCode = ProductUtils.getTourCountryCode(product);
		if (countryCode === 'AE' && cardCountryCode !== 'AE') {
			return bookingRequest.set(
				'paymentGateway',
				PAYMENT_GATEWAYS.CHECKOUT.DEFAULT,
			);
		}
		return bookingRequest;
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
