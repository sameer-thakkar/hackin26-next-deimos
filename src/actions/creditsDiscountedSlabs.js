import { ActionTypes } from 'Actions/actions';

export const requestCreditsDiscountedSlabs = () => ({
	type: ActionTypes.REQUEST_CREDITS_SLAB,
});

export const receiveCreditsDiscountedSlabs = creditsDiscountedJson => ({
	creditsDiscountedJson,
	type: ActionTypes.RECEIVE_CREDITS_SLAB,
});
