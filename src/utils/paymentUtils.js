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
import UrlUtils from './urlUtils';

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
			`${UrlUtils.getApiBaseUrl()}/api/v1/itineraries/${secureId}/payment/confirm`,
			requestData,
		);
	}
}

export default PaymentUtils;
