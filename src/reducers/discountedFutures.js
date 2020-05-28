import { ActionTypes } from 'Actions/actions';

const initialState = {
	isDiscountedFuturesModalOpen: false,
};

export const discountedFutures = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL: {
			return state.set('isDiscountedFuturesModalOpen', true);
		}
		case ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL: {
			return state.set('isDiscountedFuturesModalOpen', false);
		}
		default:
			return state;
	}
};
