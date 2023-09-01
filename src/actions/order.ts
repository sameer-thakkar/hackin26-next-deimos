import { ActionTypes } from 'Actions/actions';

export const fetchedOrderList = ({ orderList }: any) => ({
	payload: {
		orderList,
	},
	type: ActionTypes.FETCHED_ORDER_LIST,
});
