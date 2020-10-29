import { ActionTypes } from 'Actions/actions';

export const receiveTickets = ({ ticketJson, bookingId }) => ({
	ticketJson,
	bookingId,
	type: ActionTypes.RECEIVE_TICKETS,
});

export const requestTickets = ({ bookingId }) => ({
	bookingId,
	type: ActionTypes.REQUEST_TICKETS,
});
