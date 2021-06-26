import { Record } from 'immutable';

class TicketDetails extends Record(
	{
		bookingId: null,
		ticketDeliveryType: null,
		url: null,
	},
	'TicketDetails',
) {
	public bookingId: number;
	public ticketDeliveryType: TicketDeliveryType;
	public url: string;
}

enum TicketDeliveryType {
	MOBILE_VOUCHER,
	MOBILE_TICKET,
	MOBILE_EMAIL,
	MOBILE_CODE,
	PRINT_VOUCHER,
	PRINT_TICKET,
	PRINT_EMAIL,
	PRINT_CODE,
	ORDER_NUMBER,
	NONE,
}

export default TicketDetails;
