import { Record } from 'immutable';
import BookingDetails from './bookingDetails';
import PaymentDetails from './paymentDetails';
import { PAYMENT_GATEWAYS } from 'Constants/constants';

// import CustomerUser from './customerUser';

class Booking extends Record(
	{
		bookingDetails: new BookingDetails(),
		listBookingUserFields: null,
		paymentDetails: new PaymentDetails(),
		paymentGatewayCode: PAYMENT_GATEWAYS.STRIPE,
		usingHeadoutWalletPay: Boolean,
	},
	'Booking',
) {
	public paymentDetails: PaymentDetails;
	public bookingDetails: BookingDetails;
	public listBookingUserFields: any;
	public usingHeadoutWalletPay: boolean;
	public paymentGatewayCode: string;
}

export default Booking;
