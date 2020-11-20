import { Record } from 'immutable';
import Pricing from './pricing';
import Product from './product';
import { PAYMENT_GATEWAY_TYPE } from 'Constants/constants';
import Booking from './booking';
import PaymentCard from './paymentCard';

class BookingRequest extends Record(
	{
		booking: null,
		comment: null,
		customerEmail: null,
		externalPaymentSourceInfo: null,
		id: 0,
		paymentCard: null,
		paymentGatewayCode: 'UNKNOWN',
		paymentGatewayKey: null,
		paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
		paymentMethod: null,
		pricing: null,
		product: null,
	},
	'BookingRequest',
) {
	public id: number;
	public booking: Booking;
	public comment?: string;
	public customerEmail: string;
	public externalPaymentSourceInfo: object;
	public product: Product;
	public pricing: Pricing;
	public paymentCard: PaymentCard;
	public paymentGatewayCode: string;
	public paymentGatewayKey: string;
	public paymentGatewayType: string;
	public paymentMethod: string;

	constructor(props) {
		super(props);
	}
}

export default BookingRequest;
