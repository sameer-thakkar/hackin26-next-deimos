import { List, Map, Record } from 'immutable';
import BookingResponse from 'Models/bookingResponse';
import Breakup from 'Models/breakup';
import Microauth from 'Models/microauth/microauth';
import PaymentCard from 'Models/paymentCard';
import PromoObject from 'Models/promoObject';
import TourSelections from 'Models/tourSelections';

class Booking extends Record(
	{
		bookingId: null,
		bookingResponse: new BookingResponse(),
		breakup: null,
		comboSelections: null,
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
		selectedVariantId: null,
		selectionMap: null,
		stage: null,
		userFields: null,
		tourOrdering: List<string>([]),
	},
	'Booking',
) {
	public id: number;
	public bookingId: number;
	public language: string;
	public microauth?: Microauth;
	public comboSelections?: Map<string, TourSelections>;
	public selectedDate?: string;
	public selectedTime?: string;
	public selectedTourId?: number;
	public selectedVariantId?: number;
	public seatMapInfo: any;
	public stage?: string;
	public selectionMap?: Map<string, number>;
	public groupSize: number;
	public promoObject: PromoObject;
	public paymentCard: PaymentCard;
	public userFields: any;
	public bookingResponse: BookingResponse;
	public breakup: Map<string, Breakup>;
	public fetchingBreakup: boolean;
	public instantCheckout?: boolean;
	public itineraryComment?: string;
	public tourOrdering: string[];
	public isBookButtonLocked?: boolean;
	public itineraryDetails?: BookingResponse;
}

export default Booking;
