import { fromJS, List, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const orderStatusConfirmation = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.FETCHING_ORDER_STATUS_CONFIRMATION: {
			return state.set('isFetching', true);
		}
		case ActionTypes.FETCHED_ORDER_STATUS_CONFIRMATION: {
			return state
				.set('data', fromJS(action.orderStatus))
				.set('isFetching', false);
		}
		default:
			return state;
	}
};

export const orderList = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.FETCHED_ORDER_LIST:
			const { orderList } = action.payload;
			return state.merge(fromJS(orderList));
		default:
			return state;
	}
};

export const orderDetails = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.FETCHED_ORDER_DETAILS:
			const { itineraryId, orderDetails } = action.payload;
			return state.set(String(itineraryId), new List(orderDetails));
		default:
			return state;
	}
};
