export const ticketActions = {
	RECEIVE_TICKETS: 'RECEIVE_TICKETS',
};

export const receiveTickets = ({ ticketJson, bookingId }) => ({
	ticketJson,
	bookingId,
	type: ticketActions.RECEIVE_TICKETS,
});
