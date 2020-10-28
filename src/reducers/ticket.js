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
			const modifiedTicketJson = { ...ticketJson, isFetching: false };
			const ticketObj = new TicketDetails(fromJS(modifiedTicketJson));
			return state.set(
				'byId',
				ticketMap.set(String(bookingId), ticketObj),
			);
		}
		case ActionTypes.REQUEST_TICKETS: {
			const { bookingId } = action;
			const ticketMap = state.get('byId');
			const ticketObj = new TicketDetails(
				fromJS({
					isFetching: true,
				}),
			);
			return state.set(
				'byId',
				ticketMap.set(String(bookingId), ticketObj),
			);
		}
		default:
			return state;
	}
};
