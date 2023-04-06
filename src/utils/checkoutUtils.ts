import { PAYMENT_METHOD } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { isProductionEnvironment } from './envUtils';

const CHECKOUT_LIBRARY_ID = 'cko_script_tag';
let checkoutLoaded = false;
let checkoutOnLoadListeners: any = [];

export const isCheckoutLoaded = () => checkoutLoaded;

const onCheckoutLoaded = () => {
	checkoutLoaded = true;
	checkoutOnLoadListeners.forEach((listener: any) => listener());
	checkoutOnLoadListeners = [];
};

/**
 * Calls the listener if checkout is already loaded, o.w adds to the listeners that will be
 * called on load
 * @param listener function that needs to be called when checkout library is loaded
 */
const addCheckoutLoadListener = (listener: any) => {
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
export const loadCheckoutLibrary = (onLoadListener: any) => {
	if (!document.getElementById(CHECKOUT_LIBRARY_ID)) {
		const script = document.createElement('script');
		script.id = CHECKOUT_LIBRARY_ID;
		script.src = isProductionEnvironment()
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
export const removeCheckoutLoadListener = (listener: any) => {
	checkoutOnLoadListeners = checkoutOnLoadListeners.filter(
		(l: any) => l !== listener,
	);
};

const getCheckoutToken = (
	cardDetails: any,
	paymentGatewayKey: any,
	email: any,
	afterCheckoutSuccessFunction: any,
	afterCheckoutFailureFunction: any,
	// @ts-expect-error TS(6133): 'product' is declared but its value is never read.
	product,
) => {
	const { cardHolderName, cardNumber, cvv, month, year } = cardDetails;
	// eslint-disable-next-line no-undef
	// @ts-expect-error TS(2304): Cannot find name 'CheckoutKit'.
	CheckoutKit.configure({
		customerEmail: email,
		publicKey: paymentGatewayKey,
	});
	function checkoutResponseHandler(data: any) {
		if (data.type === 'error') {
			afterCheckoutFailureFunction(
				new Error(strings.INVALID_CARD_DETAILS),
			);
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
	// @ts-expect-error TS(2304): Cannot find name 'CheckoutKit'.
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
 * @param bookingRequest BookingRequestDetails model that contains all the data regarding the booking
 * @returns {Promise} a promise which resolves to the token
 */
export const fetchCheckoutToken = (bookingRequest: any) => {
	const {
		paymentMethod,
		paymentCard,
		customerEmail: email,
		paymentGatewayKey,
		product,
	} = bookingRequest;
	if (paymentMethod !== PAYMENT_METHOD.CARD)
		return Promise.reject(
			new Error(
				`Checkout does not support payment method: ${paymentMethod}`,
			),
		);
	return new Promise((resolve, reject) => {
		const successCB = (token: any) => resolve(token);
		const errorCB = (err: any) => reject(err);
		getCheckoutToken(
			paymentCard,
			paymentGatewayKey,
			email,
			successCB,
			errorCB,
			product,
		);
	});
};

export const getSeatNumbers = (
	savedSessions: any,
	id: any,
	selectedVariantId: any,
) => {
	const seatsList = savedSessions?.[id]?.[selectedVariantId].seats;
	// @ts-expect-error TS(7031): Binding element 'row' implicitly has an 'any' type... Remove this comment to see the full error message
	return seatsList?.map(({ row, seatNumbers }) =>
		seatNumbers?.map((seatNum: any) =>
			row && seatNum ? ` ${row}${seatNum}` : '',
		),
	);
};
