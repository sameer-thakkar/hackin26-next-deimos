import { List, Record } from 'immutable';
import { TourUserField } from './userField';

class Tour extends Record(
	{
		cashbackType: null,
		cashbackValue: null,
		confirmedTicketInfo: null,
		duration: null,
		hid: null,
		id: null,
		inventoryType: null,
		maxPax: null,
		minPax: null,
		name: null,
		remaining: null,
		ticketDeliveryInfo: null,
		tourGroupId: null,
		userFields: null,
		variantInfo: null, // description
	},
	'Tour',
) {
	public id: number;
	public hid: number;
	public name: string;
	public duration: number;
	public tourGroupId: number;
	public inventoryType: string;
	public minPax?: number;
	public maxPax?: number;
	public cashbackValue: number;
	public cashbackType: string;
	public confirmedTicketInfo?: string;
	public remaining?: number;
	public variantInfo?: string; // description
	public userFields: List<TourUserField>;
	public ticketDeliveryInfo?: string;

	constructor(props) {
		super(props);
	}
}

export default Tour;
