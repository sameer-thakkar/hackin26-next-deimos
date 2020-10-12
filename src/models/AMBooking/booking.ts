import { Record } from 'immutable';
import BookingDetails from './bookingDetails';
import PaymentDetails from './paymentDetails';

class Booking extends Record(
	{
		bookingDetails: new BookingDetails(),
		listBookingUserFields: null,
		paymentDetails: new PaymentDetails(),
		paymentGatewayCode: null,
		affiliateMetadata: null,
		usingHeadoutWalletPay: Boolean,
	},
	'Booking',
) {
	public bookingDetails: BookingDetails;
	public listBookingUserFields: any;
	public paymentDetails: PaymentDetails;
	public paymentGatewayCode: string;
	public affiliateMetadata: string;
	public usingHeadoutWalletPay: boolean;
}

export default Booking;
