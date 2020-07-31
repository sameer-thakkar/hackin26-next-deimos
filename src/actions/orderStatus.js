import { ActionTypes } from 'Actions/actions';

export const fetchingOrderStatus = () => ({
	type: ActionTypes.FETCHING_ORDER_STATUS,
});
export const fetchedOrderStatus = ({ orderStatus }) => ({
	orderStatus,
	type: ActionTypes.FETCHED_ORDER_STATUS,
});
export const fetchingOrderStatusConfirmation = () => ({
	type: ActionTypes.FETCHING_ORDER_STATUS_CONFIRMATION,
});
export const fetchedOrderStatusConfirmation = ({ orderStatus }) => ({
	orderStatus,
	type: ActionTypes.FETCHED_ORDER_STATUS_CONFIRMATION,
});
export const fetchingOrderDetails = () => ({
	type: ActionTypes.FETCHING_ORDER_DETAILS,
});
export const fetchedOrderDetails = ({ orderDetails }) => ({
	orderDetails,
	type: ActionTypes.FETCHED_ORDER_DETAILS,
});
