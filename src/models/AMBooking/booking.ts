import { Record } from 'immutable';
import BookingDetails from './bookingDetails';
import PaymentDetails from './paymentDetails';

class Booking extends Record(
	{
		affiliateMetadata: null,
		bookingDetails: new BookingDetails(),
		externalPaymentSourceInfo: null,
		listBookingUserFields: null,
		paymentDetails: new PaymentDetails(),
		paymentGatewayCode: null,
		paymentMethod: null,
		usingHeadoutWalletPay: Boolean,
	},
	'Booking',
) {
	public affiliateMetadata: string;
	public bookingDetails: BookingDetails;
	public externalPaymentSourceInfo: object;
	public listBookingUserFields: any;
	public paymentDetails: PaymentDetails;
	public paymentGatewayCode: string;
	public paymentMethod: string;
	public usingHeadoutWalletPay: boolean;
}

export default Booking;
