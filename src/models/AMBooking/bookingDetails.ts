import { List, Record } from 'immutable';
import Bookable from './bookable';
import PeopleProfile from './peopleProfile';

class BookingDetails extends Record(
	{
		billableValue: null,
		bookables: List<Bookable>([]),
		calipsoPriceProfileHid: null,
		clientCurrency: null,
		clientLanguage: null,
		clientTimezone: null,
		comment: '',
		couponCode: null,
		inventoryDate: null,
		inventoryTime: null,
		itineraryComment: null,
		peopleProfile: new PeopleProfile(),
		pricePayable: null,
		seatInfos: null,
		tourGroupId: null,
		tourHid: null,
		tourId: null,
	},
	'BookingDetails',
) {
	public comment: string;
	public inventoryDate: string;
	public inventoryTime: string;
	public calipsoPriceProfileHid: number;
	public tourGroupId: number;
	public tourId: number;
	public tourHid: number;
	public peopleProfile: PeopleProfile;
	public couponCode: string;
	public pricePayable: number;
	public seatInfos: any;
	public bookables: List<Bookable>;
	public clientCurrency: string;
	public clientLanguage: string;
	public billableValue?: number;
	public itineraryComment?: string;
	public clientTimezone?: string;
}

export default BookingDetails;
