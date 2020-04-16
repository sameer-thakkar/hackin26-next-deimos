import EnvUtils from './envUtils';
import {
	CHECKOUT_API_KEYS,
	PAYMENT_GATEWAYS,
	PAYMENT_METHOD,
} from 'Constants/constants';
import { notify } from 'Components/core/common/notify';

const CHECKOUT_LIBRARY_ID = 'cko_script_tag';
let checkoutLoaded = false;
let checkoutOnLoadListeners = [];

const isCheckoutLoaded = () => checkoutLoaded;

const getCheckoutPublicKey = paymentGateway => {
	if (EnvUtils.isProductionEnvironment()) {
		switch (paymentGateway) {
			case PAYMENT_GATEWAYS.CHECKOUT.UAE:
				return CHECKOUT_API_KEYS.PROD.UAE;
			default:
				return CHECKOUT_API_KEYS.PROD.DEFAULT;
		}
	}
	return CHECKOUT_API_KEYS.TEST;
};

const onCheckoutLoaded = () => {
	checkoutLoaded = true;
	checkoutOnLoadListeners.forEach(listener => listener());
	checkoutOnLoadListeners = [];
};

/**
 * Calls the listener if checkout is already loaded, o.w adds to the listeners that will be
 * called on load
 * @param listener function that needs to be called when checkout library is loaded
 */
const addCheckoutLoadListener = listener => {
	if (typeof listener === 'function') {
		if (isCheckoutLoaded()) listener();
		else checkoutOnLoadListeners.push(listener);
	}
};

/**
 * Triggers the checkout library load.
 *
 * If the library is already loaded, then the listener is called right away
 *
 * @param onLoadListener the listener that needs to be notified when checkout loads
 */
const loadCheckoutLibrary = onLoadListener => {
	if (!document.getElementById(CHECKOUT_LIBRARY_ID)) {
		const script = document.createElement('script');
		script.id = CHECKOUT_LIBRARY_ID;
		script.src = EnvUtils.isProductionEnvironment()
			? 'https://cdn.checkout.com/js/checkoutkit.js'
			: 'https://cdn.checkout.com/sandbox/js/checkoutkit.js';
		script.defer = true;
		script.onload = onCheckoutLoaded;
		document.body.appendChild(script);
	}
	addCheckoutLoadListener(onLoadListener);
};

/**
 * Removes the listener from the checkout on load listeners
 * @param listener function that needs to be removed from the checkout on load listeners
 */
const removeCheckoutLoadListener = listener => {
	checkoutOnLoadListeners = checkoutOnLoadListeners.filter(
		l => l !== listener,
	);
};

const getCheckoutToken = (
	{ cardHolderName, cardNumber, cvv, month, year },
	paymentGateway,
	email,
	afterCheckoutSuccessFunction,
	afterCheckoutFailureFunction,
) => {
	// eslint-disable-next-line no-undef
	CheckoutKit.configure({
		customerEmail: email,
		publicKey: getCheckoutPublicKey(paymentGateway),
	});
	function checkoutResponseHandler(data) {
		if (data.type === 'error') {
			notify.show('Invalid card details', 'error', 3000);
			afterCheckoutFailureFunction();
		} else {
			const checkoutToken = {
				token: data.id,
				country: data.binData ? data.binData.issuerCountryISO2 : null,
				cardHolderName: data.card.name,
			};
			afterCheckoutSuccessFunction(checkoutToken);
		}
		return null;
	}
	const expYear = `20${year}`;

	// eslint-disable-next-line no-undef
	return CheckoutKit.createCardToken(
		{
			name: cardHolderName,
			number: cardNumber,
			expiryMonth: month,
			expiryYear: expYear,
			cvv,
		},
		{
			includeBinData: true,
		},
		checkoutResponseHandler,
	);
};

/**
 * @param bookingRequest BookingRequest model that contains all the data regarding the booking
 * @returns {Promise} a promise which resolves to the token
 */
const fetchCheckoutToken = bookingRequest => {
	const {
		paymentMethod,
		paymentCard,
		customerEmail: email,
		paymentGateway,
	} = bookingRequest;
	if (paymentMethod !== PAYMENT_METHOD.CARD)
		return Promise.reject(
			new Error(
				`Checkout does not support payment method: ${paymentMethod}`,
			),
		);
	return new Promise((resolve, reject) => {
		const successCB = token => resolve(token);
		const errorCB = err => reject(err);
		getCheckoutToken(
			paymentCard,
			paymentGateway,
			email,
			successCB,
			errorCB,
		);
	});
};

export {
	isCheckoutLoaded,
	loadCheckoutLibrary,
	removeCheckoutLoadListener,
	fetchCheckoutToken,
};
