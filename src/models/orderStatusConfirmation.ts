import { Record } from 'immutable';

class OrderStatusConfirmation extends Record(
	{
		id: null,
		orderStatus: null,
	},
	'OrderStatus',
) {
	public id: number;
	public orderStatus: string;
}

export default OrderStatusConfirmation;
