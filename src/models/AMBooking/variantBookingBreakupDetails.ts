import { List, Record } from 'immutable';
import BookingDetails from 'Models/AMBooking/bookingDetails';

class VariantBookingBreakupDetails extends Record(
	{
		bookingDetailsList: null,
		productId: null,
		variantId: null,
	},
	'VariantBookingBreakupDetails',
) {
	public bookingDetailsList: List<BookingDetails>;
	public productId: number;
	public variantId: number;
}

export default VariantBookingBreakupDetails;
