import { List, Record } from 'immutable';
import Tour from './tour';

class Variant extends Record(
	{
		boosterTags: null,
		confirmedTicketInfo: null,
		id: null,
		language: null,
		listingPrice: null,
		name: null,
		productId: null,
		ticketDeliveryInfo: null,
		tours: null,
		variantInfo: null,
	},
	'Variant',
) {
	public boosterTags: null;
	public confirmedTicketInfo: null;
	public id: null;
	public language: null;
	public listingPrice: null;
	public name: null;
	public productId: null;
	public ticketDeliveryInfo: null;
	public tours: List<Tour>;
	public variantInfo: null;

	constructor(props) {
		super(props);
	}
}

export default Variant;
