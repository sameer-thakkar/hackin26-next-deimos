import { ActionTypes } from 'Actions/actions';

export const receiveTickets = ({
    ticketJson
}: any) => ({
	payload: { ticketJson },
	type: ActionTypes.RECEIVE_TICKETS,
});
