import { List, Record } from 'immutable';
import BookingRequestDetails from 'Models/AMBooking/bookingRequestDetails';

class VariantBookingRequest extends Record(
	{
		bookingRequestList: null,
		productId: null,
		variantId: null,
	},
	'VariantBookingRequest',
) {
	public bookingRequestList: List<BookingRequestDetails>;
	public productId: number;
	public variantId: number;
}

export default VariantBookingRequest;
