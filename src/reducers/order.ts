import { ActionTypes } from 'Actions/actions';

export const orderStatusConfirmation = (state = {}, action: any) => {
	switch (action.type) {
		case ActionTypes.FETCHING_ORDER_STATUS_CONFIRMATION: {
			return {
				...state,
				isFetching: true,
			};
		}
		case ActionTypes.FETCHED_ORDER_STATUS_CONFIRMATION: {
			return {
				...state,
				data: action.orderStatus,
				isFetching: false,
			};
		}
		default:
			return state;
	}
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const orderList = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.FETCHED_ORDER_LIST:
			const { orderList } = action.payload;
			return {
				...state,
				...(orderList || {}),
			};
		default:
			return state;
	}
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const orderDetails = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.FETCHED_ORDER_DETAILS:
			const { itineraryId, orderDetails } = action.payload;
			return {
				...state,
				[String(itineraryId)]: orderDetails,
			};
		default:
			return state;
	}
};
