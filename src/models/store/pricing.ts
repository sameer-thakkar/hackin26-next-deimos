import { Map, Record } from 'immutable';
import Pricing from '../pricing';

export class PricingStore extends Record({
	byProductId: null,
	status: null,
}) {
	public byProductId: Map<string, Pricing>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
