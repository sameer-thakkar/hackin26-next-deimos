import { fromJS, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import OrderDetails from 'Models/orderDetails';
import OrderStatus from 'Models/orderStatus';
import OrderStatusConfirmationPage from 'Models/orderStatusConfirmation';

export const orderStatusConfirmation = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.FETCHING_ORDER_STATUS_CONFIRMATION: {
			return state.set('isFetching', true);
		}
		case ActionTypes.FETCHED_ORDER_STATUS_CONFIRMATION: {
			return state
				.set(
					'data',
					new OrderStatusConfirmationPage(fromJS(action.orderStatus)),
				)
				.set('isFetching', false);
		}
		default:
			return state;
	}
};

export const orderStatus = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.FETCHING_ORDER_STATUS: {
			return state.set('isFetching', true);
		}
		case ActionTypes.FETCHED_ORDER_STATUS: {
			return state
				.set('data', new OrderStatus(fromJS(action.orderStatus)))
				.set('isFetching', false);
		}
		default:
			return state;
	}
};

export const orderDetails = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.FETCHING_ORDER_DETAILS: {
			return state.set('isFetching', true);
		}
		case ActionTypes.FETCHED_ORDER_DETAILS: {
			return state
				.set('data', new OrderDetails(fromJS(action.orderDetails)))
				.set('isFetching', false);
		}
		default:
			return state;
	}
};
