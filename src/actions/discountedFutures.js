import { ActionTypes } from './actions';

export const openDiscountedFuturesModal = () => ({
	type: ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL,
});

export const closeDiscountedFuturesModal = () => ({
	type: ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL,
});
