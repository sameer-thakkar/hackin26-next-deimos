import { List, Record } from 'immutable';
import PaymentDetails from 'src/models/AMBooking/paymentDetails';
import VariantBookingRequest from 'Models/AMBooking/variantBookingRequest';

class Booking extends Record(
	{
		affiliateMetadata: null,
		clientCurrency: null,
		clientLanguage: null,
		variantBookingRequestList: null,
		paymentDetails: new PaymentDetails(),
	},
	'Booking',
) {
	public affiliateMetadata: string;
	public clientCurrency: string;
	public clientLanguage: string;
	public variantBookingRequestList: List<VariantBookingRequest>;
	public paymentDetails: PaymentDetails;
}

export default Booking;
