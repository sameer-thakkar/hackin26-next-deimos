import { ActionTypes } from 'Actions/actions';
import { fromJS } from 'immutable';

const initialState = fromJS({
	showCTA: false,
	isDiscountedFuturesModalOpen: false,
	isProductTypeAsDiscountedFuture: false,
	isDiscountedFuturesSingleTour: false,
});

export const discountedFutures = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL: {
			const { showCTA } = action;
			return state
				.set('isDiscountedFuturesModalOpen', true)
				.set('showCTA', showCTA);
		}
		case ActionTypes.DISCOUNTED_FUTURE_PRODUCT_TYPE: {
			return state.set('isProductTypeAsDiscountedFuture', true);
		}
		case ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL: {
			return state.set('isDiscountedFuturesModalOpen', false);
		}
		case ActionTypes.DISCOUNTED_FUTURE_SINGLE_TOUR_PRODUCT_TYPE: {
			return state.set('isDiscountedFuturesSingleTour', true);
		}
		default:
			return state;
	}
};
