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
		couponCode: null,
		comment: '',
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
	public billableValue?: number;
	public bookables: List<Bookable>;
	public calipsoPriceProfileHid: number;
	public clientCurrency: string;
	public clientLanguage: string;
	public clientTimezone?: string;
	public comment: string;
	public couponCode?: string;
	public itineraryComment?: string;
	public inventoryDate: string;
	public inventoryTime: string;
	public peopleProfile: PeopleProfile;
	public pricePayable: number;
	public seatInfos: any;
	public tourGroupId: number;
	public tourHid: number;
	public tourId: number;
}

export default BookingDetails;
