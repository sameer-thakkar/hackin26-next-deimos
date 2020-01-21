export const slotsActions = {
	REQUEST_SLOTS: 'REQUEST_SLOTS',
	RECEIVE_SLOTS: 'RECEIVE_SLOTS',
};

export const requestSlots = productId => ({
	productId,
	type: slotsActions.REQUEST_SLOTS,
});

export const receiveSlots = (productId, slotsJson) => ({
	productId,
	slotsJson,
	type: slotsActions.RECEIVE_SLOTS,
});
