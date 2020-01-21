import { Record } from 'immutable';
import Availability from './availability';
import PriceTag from './priceTag';

class TimeSlot extends Record(
	{
		availability: null,
		priceTag: null,
		time: null,
	},
	'TimeSlot',
) {
	public time: string;
	public priceTag: PriceTag;
	public availability: Availability;
}

export default TimeSlot;
