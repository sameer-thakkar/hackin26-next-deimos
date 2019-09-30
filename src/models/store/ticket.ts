import { Map, Record } from 'immutable';
import TicketDetails from '../ticket';

export class TicketStore extends Record({
	byId: Map<string, TicketDetails>(),
}) {
	public byId: Map<string, TicketDetails>;
	constructor(props) {
		super(props);
	}
}
