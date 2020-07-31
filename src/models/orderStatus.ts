import { List, Record } from 'immutable';
import Currency from './currency';

class Item extends Record(
	{
		bookingSplitUp: null,
		bookingType: null,
		cityCode: null,
		elapsed: null,
		groupBooking: null,
		groupSize: null,
		id: null,
		orderStatus: null,
		pricePayed: null,
		pricePayedCurrency: null,
		productId: null,
		productName: null,
		startDate: null,
		startTime: null,
		time: null,
		variantName: null,
		wasLoggedIn: null,
	},
	'Item',
) {
	public id: number;
	public time: number;
	public bookingType: string;
	public cityCode: string;
	public productId: number;
	public productName: string;
	public variantName: string;
	public startDate: string;
	public startTime: string;
	public groupBooking: boolean;
	public groupSize: number;
	public bookingSplitUp: any;
	public pricePayed: number;
	public pricePayedCurrency: Currency;
	public orderStatus: string;
	public wasLoggedIn: boolean;
	public elapsed: boolean;
}

class OrderStatus extends Record(
	{
		items: null,
		total: null,
	},
	'OrderStatus',
) {
	public items?: List<Item>;
	public total: number;
}

export default OrderStatus;
