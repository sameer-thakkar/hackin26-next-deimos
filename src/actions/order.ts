import { ActionTypes } from 'Actions/actions';

export const fetchedOrderList = ({ orderList }: any) => ({
	payload: {
		orderList,
	},
	type: ActionTypes.FETCHED_ORDER_LIST,
});

export const fetchedOrderDetails = ({ orderDetails, itineraryId }: any) => ({
	payload: {
		orderDetails,
		itineraryId,
	},
	type: ActionTypes.FETCHED_ORDER_DETAILS,
});

export const fetchingOrderStatusConfirmation = () => ({
	type: ActionTypes.FETCHING_ORDER_STATUS_CONFIRMATION,
});

// @ts-expect-error TS(7031): Binding element 'orderStatus' implicitly has an 'a... Remove this comment to see the full error message
export const fetchedOrderStatusConfirmation = ({ orderStatus }) => ({
	orderStatus,
	type: ActionTypes.FETCHED_ORDER_STATUS_CONFIRMATION,
});
