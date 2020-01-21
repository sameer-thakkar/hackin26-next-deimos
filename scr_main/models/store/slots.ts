import { Map, Record } from 'immutable';
import Slots from '../slots';

export class SlotsStore extends Record({
	byProductId: null,
	status: null,
}) {
	public byProductId: Map<string, Slots>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
