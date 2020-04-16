export const applePayActions = {
	REQUEST_AVAILABILITY: 'REQUEST_APPLE_PAY_AVAILABILITY',
	RECEIVE_AVAILABILITY: 'RECEIVE_APPLE_PAY_AVAILABILITY',
	ERROR_AVAILABILITY: 'ERROR_APPLE_PAY_AVAILABILITY',
};

export const requestApplePayAvailability = () => ({
	type: applePayActions.REQUEST_AVAILABILITY,
});

export const receiveApplePayAvailability = isAvailable => ({
	isAvailable,
	type: applePayActions.RECEIVE_AVAILABILITY,
});

export const errorApplePayAvailability = () => ({
	type: applePayActions.ERROR_AVAILABILITY,
});
