import { ActionTypes } from 'Actions/actions';

const initialState = {
	showCTA: false,
	isDiscountedFuturesModalOpen: false,
	isProductTypeAsDiscountedFuture: false,
	isDiscountedFuturesSingleTour: false,
};

export const discountedFutures = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL: {
			const { showCTA } = action;
			return {
			    ...state,
			    'isDiscountedFuturesModalOpen': true,
				showCTA
			};
		}
		case ActionTypes.DISCOUNTED_FUTURE_PRODUCT_TYPE: {
			return {
			    ...state,
			    'isProductTypeAsDiscountedFuture': true
			};
		}
		case ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL: {
			return {
			    ...state,
			    'isDiscountedFuturesModalOpen': false
			};
		}
		case ActionTypes.DISCOUNTED_FUTURE_SINGLE_TOUR_PRODUCT_TYPE: {
			return {
			    ...state,
			    'isDiscountedFuturesSingleTour': true
			};
		}
		default:
			return state;
	}
};
