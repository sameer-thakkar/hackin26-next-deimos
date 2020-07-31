import { Record } from 'immutable';
import Pricing from './pricing';
import Product from './product';
import { PAYMENT_GATEWAY_TYPE, PAYMENT_METHOD } from 'Constants/constants';
import Booking from './booking';
import PaymentCard from './paymentCard';

class BookingRequest extends Record(
	{
		booking: null,
		comment: null,
		customerEmail: null,
		id: 0,
		paymentCard: null,
		paymentGateway: 'UNKNOWN',
		paymentGatewayKey: null,
		paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
		paymentMethod: PAYMENT_METHOD.CARD,
		pricing: null,
		product: null,
	},
	'BookingRequest',
) {
	public id: number;
	public booking: Booking;
	public product: Product;
	public pricing: Pricing;
	public paymentCard: PaymentCard;
	public comment?: string;
	public customerEmail: string;
	public paymentGateway: string;
	public paymentGatewayKey: string;
	public paymentGatewayType: string;
	public paymentMethod: string;

	constructor(props) {
		super(props);
	}
}

export default BookingRequest;
