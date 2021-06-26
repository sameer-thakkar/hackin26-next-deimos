import { ActionTypes } from 'Actions/actions';

export const receiveTickets = ({ ticketJson }) => ({
	payload: { ticketJson },
	type: ActionTypes.RECEIVE_TICKETS,
});
