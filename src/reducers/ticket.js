import { fromJS } from 'immutable';
import { TicketStore } from 'Models/store/ticket';
import TicketDetails from 'Models/ticket';
import { ActionTypes } from 'Actions/actions';

const initialState = new TicketStore({
	byId: fromJS({}),
});

export const ticketStore = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.RECEIVE_TICKETS: {
			const { ticketJson, bookingId } = action;
			const ticketMap = state.get('byId');
			const ticketObj = new TicketDetails(fromJS(ticketJson));
			return state.set(
				'byId',
				ticketMap.set(String(bookingId), ticketObj),
			);
		}
		default:
			return state;
	}
};
