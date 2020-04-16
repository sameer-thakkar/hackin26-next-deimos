import { notify } from 'Components/core/common/notify';
import { PAYMENT_METHOD, STRIPE_API_KEYS } from 'Constants/constants';
import EnvUtils from './envUtils';
import ProductUtils from './productUtils';

const STRIPE_LIB_ID = 'stripeLib';
let stripeLoaded = false;
let stripeOnLoadListeners = [];

const isStripeLoaded = () => stripeLoaded;

const getStripePublicKey = () => {
	if (EnvUtils.isProductionEnvironment()) {
		return STRIPE_API_KEYS.PROD;
	}
	return STRIPE_API_KEYS.TEST;
};

const onStripeLoaded = () => {
	stripeLoaded = true;
	Stripe.setPublishableKey(getStripePublicKey()); // eslint-disable-line no-undef
	stripeOnLoadListeners.forEach(listener => listener());
	stripeOnLoadListeners = [];
};

/**
 * Calls the listener if stripe is already loaded, o.w adds to the listeners that will be
 * called on load
 * @param listener function that needs to be called when stripe library is loaded
 */
const addStripeLoadListener = listener => {
	if (typeof listener === 'function') {
		if (isStripeLoaded()) listener();
		else stripeOnLoadListeners.push(listener);
	}
};

/**
 * Removes the listener from the stripe on load listeners
 * @param listener function that needs to be removed from the stripe on load listeners
 */
const removeStripeLoadListener = listener => {
	stripeOnLoadListeners = stripeOnLoadListeners.filter(l => l !== listener);
};

/**
 * Triggers the stripe library load.
 *
 * If the library is already loaded, then the listener is called right away
 *
 * @param onLoadListener the listener that needs to be notified when stripe loads
 */
const loadStripeLibrary = onLoadListener => {
	if (!document.getElementById(STRIPE_LIB_ID)) {
		const script = document.createElement('script');
		script.id = STRIPE_LIB_ID;
		script.src = 'https://js.stripe.com/v2/';
		script.defer = true;
		script.onload = onStripeLoaded;
		document.body.appendChild(script);
	}
	addStripeLoadListener(onLoadListener);
};

/**
 * @return Promise a promise which resolves to apple pay availability(boolean)
 */
const fetchStripeApplePayAvailability = () =>
	new Promise((resolve, reject) => {
		const onAvailability = isAvailable => resolve(!!isAvailable);
		try {
			Stripe.applePay.checkAvailability(onAvailability); // eslint-disable-line no-undef
		} catch (err) {
			reject(err);
		}
	});

const getStripeToken = (
	paymentCard,
	afterStripeSuccessFunction,
	afterStripeFailureFunction,
) => {
	// TODO: add logic to not have card payment logic if net amount is zero

	function stripeResponseHandler(status, response) {
		if (response.error) {
			// Show the errors
			notify.show(response.error.message || 'Card Error', 'error', 3000);
			afterStripeFailureFunction();
		} else {
			// Token was created!
			// Get the token ID:
			const stripeToken = {
				token: response.id,
				country: response.card.country,
				cardHolderName: response.card.name,
			};
			afterStripeSuccessFunction(stripeToken);
		}
		return null;
	}
	const {
		cardHolderName,
		cardNumber,
		cvv,
		month,
		year,
		addressLine1,
		addressLine2,
		addressCity,
		addressState,
		addressCountry,
		addressZip,
	} = paymentCard;
	const tokenObject = {
		name: cardHolderName,
		number: cardNumber,
		cvc: cvv,
		exp_month: month,
		exp_year: year,
	};
	if (addressZip || addressLine1) {
		Object.assign(tokenObject, {
			address_line1: addressLine1,
			address_line2: addressLine2,
			address_city: addressCity,
			address_state: addressState,
			address_country: addressCountry,
			address_zip: addressZip,
		});
	}
	return Stripe.card.createToken(tokenObject, stripeResponseHandler); // eslint-disable-line no-undef
};

const fetchApplePayToken = ({ product, booking }) => {
	const countryCode = ProductUtils.getTourCountryCode(product);
	const currencyCode = booking.getIn([
		'breakup',
		'billablePrice',
		'currency',
		'code',
	]);
	const price = String(booking.getIn(['breakup', 'billablePrice', 'value']));
	return new Promise((resolve, reject) => {
		const paymentRequest = {
			countryCode,
			currencyCode,
			total: { label: 'headout.com', amount: price },
		};
		const successCB = (result, completion) => {
			resolve({
				token: result.token.id,
				success: () => {
					completion(ApplePaySession.STATUS_SUCCESS); // eslint-disable-line no-undef
				},
				failure: () => {
					completion(ApplePaySession.STATUS_FAILURE); // eslint-disable-line no-undef
				},
			});
		};
		// eslint-disable-next-line no-undef
		const session = Stripe.applePay.buildSession(
			paymentRequest,
			successCB,
			reject,
		);
		session.oncancel = () => reject(new Error('Payment cancelled'));
		session.begin();
	});
};

/**
 * @param bookingRequest BookingRequest model that contains all the information regarding the booking
 * @return Promise a promise that resolves to the stripe token for the paymentCard
 */
const fetchStripeToken = bookingRequest => {
	const { paymentMethod, paymentCard, product, booking } = bookingRequest;
	if (paymentMethod === PAYMENT_METHOD.CARD) {
		return new Promise((resolve, reject) => {
			const successCB = token => resolve(token);
			const errorCB = err => reject(err);
			getStripeToken(paymentCard, successCB, errorCB);
		});
	} else if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
		return fetchApplePayToken({ product, booking });
	}
	return Promise.reject(
		new Error(`Stripe does not support payment method: ${paymentMethod}`),
	);
};

export {
	isStripeLoaded,
	loadStripeLibrary,
	fetchStripeToken,
	fetchStripeApplePayAvailability,
	removeStripeLoadListener,
};
