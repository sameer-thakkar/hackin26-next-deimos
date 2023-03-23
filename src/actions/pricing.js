import { ActionTypes } from 'Actions/actions';

export const pricingActions = {
	REQUEST_PRICING: 'REQUEST_PRICING',
	RECEIVE_PRICING: 'RECEIVE_PRICING',
	REQUEST_PRICING_FOR_RANGE: 'REQUEST_PRICING_FOR_RANGE',
	RECEIVE_PRICING_FOR_RANGE: 'RECEIVE_PRICING_FOR_RANGE',
	FORMAT_PRICING: 'FORMAT_PRICING',
};

export const requestPricingForRange = ({ productId, fromDate, toDate }) => ({
	payload: {
		productId,
		fromDate,
		toDate,
	},
	type: pricingActions.REQUEST_PRICING_FOR_RANGE,
});

export const receivePricingForRange = ({
	productId,
	variantId,
	pricingJSON,
	inventoryTimeZone,
	isDigitalExperience,
	variants,
	currenciesMap,
	inventoryStructure,
}) => ({
	type: pricingActions.RECEIVE_PRICING_FOR_RANGE,
	payload: {
		productId,
		variantId,
		pricingJSON,
		inventoryTimeZone,
		isDigitalExperience,
		variants,
		currenciesMap,
		inventoryStructure,
	},
});

export const resetPricingStore = ({ id }) => ({
	type: ActionTypes.RESET_PRICING,
	payload: {
		productId: id,
	},
});
