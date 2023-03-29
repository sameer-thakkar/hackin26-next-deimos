import groupBy from 'lodash.groupby';

import { customMergeDeep, fromEntries } from 'Utils/gen';

import { ActionTypes } from 'Actions/actions';

export const ticketStore = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.RECEIVE_TICKETS: {
			const { ticketJson } = action.payload;
			const ticketMap = fromEntries(
				Object.entries(
					groupBy(
						ticketJson.map(ticketDetails => ticketDetails),
						'bookingId',
					),
				)?.map(([x, y]) => [x, y?.[0]]),
			);
			return customMergeDeep(state, ticketMap);
		}
		default:
			return state;
	}
};
