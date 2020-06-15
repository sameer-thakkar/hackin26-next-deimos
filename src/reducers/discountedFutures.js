import { ActionTypes } from 'Actions/actions';

const initialState = {
	isDiscountedFuturesModalOpen: false,
	showCTA: false,
};

export const discountedFutures = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL: {
			const { showCTA } = action;
			return state
				.set('isDiscountedFuturesModalOpen', true)
				.set('showCTA', showCTA);
		}
		case ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL: {
			return state.set('isDiscountedFuturesModalOpen', false);
		}
		default:
			return state;
	}
};
