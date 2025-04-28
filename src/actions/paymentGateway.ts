import type { TSavedCardsResponse } from 'src/types/pricing';

import { ActionTypes } from 'Actions/actions';

import type { TPaymentMethod } from 'Constants/constants';

export const setPaymentGatewayDetails = (paymentGatewayDetails: any) => ({
	type: ActionTypes.SET_PAYMENT_GATEWAY_DETAILS,

	payload: {
		paymentGatewayDetails,
	},
});

export const disablePaymentMethod = (paymentMethod: TPaymentMethod) => ({
	type: ActionTypes.DISABLE_PAYMENT_METHOD,
	payload: {
		paymentMethod,
	},
});

export const setCustomPaymentFieldValue = (
	paymentMethod: any,
	customFieldId: any,
	value: any,
) => ({
	type: ActionTypes.SET_CUSTOM_PAYMENT_FIELD_VALUE,
	payload: {
		paymentMethod,
		customFieldId,
		value,
	},
});

/**
 * Action to set saved cards
 * @param savedCards - The saved cards to set of type TSavedCardsResponse
 * @returns The action object
 */
export const setSavedCards = (savedCards: TSavedCardsResponse | null) => ({
	type: ActionTypes.SET_SAVED_CARDS,
	payload: {
		savedCards,
	},
});
