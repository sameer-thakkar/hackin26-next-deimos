import { ActionTypes } from 'Actions/actions';

export const pricingActions = {
	REQUEST_PRICING: 'REQUEST_PRICING',
	RECEIVE_PRICING: 'RECEIVE_PRICING',
	FORMAT_PRICING: 'FORMAT_PRICING',
};

export const requestPricing = productId => ({
	productId,
	type: pricingActions.REQUEST_PRICING,
});

export const receivePricing = (
	productId,
	variantId,
	pricingJSON,
	inventoryTimeZone,
	isDigitalExperience,
) => ({
	type: pricingActions.RECEIVE_PRICING,
	payload: {
		productId,
		variantId,
		pricingJSON,
		inventoryTimeZone,
		isDigitalExperience,
	},
});

export const resetPricingStore = ({ id }) => ({
	type: ActionTypes.RESET_PRICING,
	payload: {
		productId: id,
	},
});
