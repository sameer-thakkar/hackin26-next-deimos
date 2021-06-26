import { Record } from 'immutable';
import BookingDetails from './bookingDetails';

class BookingRequestDetails extends Record(
	{
		bookingDetails: new BookingDetails(),
		listBookingUserFields: null,
	},
	'BookingRequestDetails',
) {
	public bookingDetails: BookingDetails;
	public listBookingUserFields: object;
}

export default BookingRequestDetails;
