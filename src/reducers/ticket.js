import { ActionTypes } from 'Actions/actions';
import { customMergeDeep } from 'Utils/gen';
import groupBy from 'lodash.groupby';

export const ticketStore = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.RECEIVE_TICKETS: {
			const { ticketJson } = action.payload;
			const ticketMap =
				groupBy(ticketJson
					.map(ticketDetails => ticketDetails), 'bookingId')
				.map(x => x?.[0]);
			return customMergeDeep(state, ticketMap);
		}
		default:
			return state;
	}
};
