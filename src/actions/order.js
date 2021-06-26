import { ActionTypes } from 'Actions/actions';

export const fetchedOrderList = ({ orderList }) => ({
	payload: {
		orderList,
	},
	type: ActionTypes.FETCHED_ORDER_LIST,
});

export const fetchedOrderDetails = ({ orderDetails, itineraryId }) => ({
	payload: {
		orderDetails,
		itineraryId,
	},
	type: ActionTypes.FETCHED_ORDER_DETAILS,
});

export const fetchingOrderStatusConfirmation = () => ({
	type: ActionTypes.FETCHING_ORDER_STATUS_CONFIRMATION,
});

export const fetchedOrderStatusConfirmation = ({ orderStatus }) => ({
	orderStatus,
	type: ActionTypes.FETCHED_ORDER_STATUS_CONFIRMATION,
});
