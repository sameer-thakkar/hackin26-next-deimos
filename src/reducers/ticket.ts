// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import groupBy from 'lodash.groupby';

import { customMergeDeep, fromEntries } from 'Utils/gen';

import { ActionTypes } from 'Actions/actions';

export const ticketStore = (state = {}, action: any) => {
	switch (action.type) {
		case ActionTypes.RECEIVE_TICKETS: {
			const { ticketJson } = action.payload;
			const ticketMap = fromEntries(
				Object.entries(
					groupBy(
						ticketJson.map((ticketDetails: any) => ticketDetails),
						'bookingId',
					),
				)?.map(([x, y]) => [x, (y as any)?.[0]]),
			);
			return customMergeDeep(state, ticketMap);
		}
		default:
			return state;
	}
};
