import { Record } from 'immutable';
import Currency from './currency';

class Card extends Record(
	{
		brand: null,
		expMonth: null,
		expYear: null,
		funding: null,
		last4: null,
		method: null,
	},
	'PageInfo',
) {
	public brand: string;
	public expMonth: number;
	public expYear: number;
	public funding: string;
	public last4: string;
	public method?: string;
}

class StartPoint extends Record(
	{
		addressLine1: null,
		addressLine2: null,
		cityName: null,
		countryCode: null,
		latitude: null,
		longitude: null,
		postalCode: null,
		state: null,
	},
	'OrderStatusListItem',
) {
	public latitude: number;
	public longitude: number;
	public addressLine1?: string;
	public addressLine2?: string;
	public cityName?: string;
	public postalCode?: string;
	public state?: string;
	public countryCode?: string;
}

class OrderDetails extends Record(
	{
		bookingSplitUp: null,
		card: null,
		elapsed: null,
		emailId: null,
		groupBooking: null,
		groupSize: null,
		id: null,
		orderStatus: null,
		phonenumber: null,
		pricePayed: null,
		pricePayedCurrency: null,
		productId: null,
		productName: null,
		startDate: null,
		startPoint: null,
		startTime: null,
		time: null,
		variantName: null,
		wasLoggedIn: null,
	},
	'OrderDetails',
) {
	public id: number;
	public time: number;
	public productName: string;
	public productId: number;
	public variantName: string;
	public startDate: string;
	public startTime: string;
	public groupBooking: boolean;
	public groupSize: number;
	public bookingSplitUp: any;
	public emailId: string;
	public phonenumber?: string;
	public pricePayed: number;
	public pricePayedCurrency: Currency;
	public orderStatus: string;
	public wasLoggedIn: boolean;
	public card?: Card;
	public startPoint: StartPoint;
	public elapsed: boolean;
}

export default OrderDetails;
