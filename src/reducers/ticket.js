import { fromJS, List, Map } from 'immutable';
import TicketDetails from 'Models/ticket';
import { ActionTypes } from 'Actions/actions';

export const ticketStore = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.RECEIVE_TICKETS: {
			const { ticketJson } = action.payload;
			const ticketMap = new List(
				ticketJson.map(
					ticketDetails => new TicketDetails(fromJS(ticketDetails)),
				),
			)
				.groupBy(ticket => String(ticket.get('bookingId')))
				.map(x => x.first());
			return state.mergeDeep(ticketMap);
		}
		default:
			return state;
	}
};
