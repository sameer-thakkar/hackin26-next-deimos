import { ActionTypes } from './actions';

export const pricingActions = {
	REQUEST_PRICING: 'REQUEST_PRICING',
	RECEIVE_PRICING: 'RECEIVE_PRICING',
	FORMAT_PRICING: 'FORMAT_PRICING',
};

export const requestPricing = (productId) => ({
	productId,
	type: pricingActions.REQUEST_PRICING,
});

export const receivePricing = (
	productId,
	pricingJSON,
	isDigitalExperience,
	inventoryTimeZone,
) => ({
	productId,
	pricingJSON,
	isDigitalExperience,
	inventoryTimeZone,
	type: pricingActions.RECEIVE_PRICING,
});

export const resetPricingStore = ({ id }) => ({
	type: ActionTypes.RESET_PRICING,
	payload: {
		productId: id,
	},
});
