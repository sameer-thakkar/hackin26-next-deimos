import { List, Map, Record } from 'immutable';
import BookingResponse from './bookingResponse';
import Breakup from './breakup';
import Microauth from './microauth/microauth';
import PaymentCard from './paymentCard';
import PromoObject from './promoObject';

class Booking extends Record(
	{
		bookingId: null,
		bookingResponse: new BookingResponse(),
		breakup: null,
		fetchingBreakup: null,
		groupSize: 0,
		id: null,
		instantCheckout: false,
		isBookButtonLocked: false,
		itineraryComment: null,
		itineraryDetails: null,
		language: null,
		microauth: new Microauth(),
		paymentCard: null,
		promoObject: null,
		seatMapInfo: null,
		selectedDate: null,
		selectedTime: null,
		selectedTourId: null,
		selectionMap: null,
		stage: null,
		userFields: null,
		variantOrdering: List<string>([]),
	},
	'Booking',
) {
	public id: number;
	public bookingId: number;
	public language: string;
	public microauth?: Microauth;
	public selectedDate?: string;
	public selectedTime?: string;
	public selectedTourId?: number;
	public seatMapInfo: any;
	public stage?: string;
	public selectionMap?: Map<string, number>;
	public groupSize: number;
	public promoObject: PromoObject;
	public paymentCard: PaymentCard;
	public userFields: any;
	public bookingResponse: BookingResponse;
	public breakup: Map<string,Breakup>;
	public fetchingBreakup: boolean;
	public instantCheckout?: boolean;
	public itineraryComment?: string;
	public variantOrdering: string[];
	public isBookButtonLocked?: boolean;
	public itineraryDetails?: BookingResponse;
}

export default Booking;
