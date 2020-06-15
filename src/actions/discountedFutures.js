import { ActionTypes } from './actions';

export const openDiscountedFuturesModal = ({ showCTA }) => ({
	type: ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL,
	showCTA,
});

export const closeDiscountedFuturesModal = () => ({
	type: ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL,
});
