import { Record } from 'immutable';

class TicketDetails extends Record({
	ticketDeliveryType: null,
	url: null,
	isFetching: null,
}) {
	public ticketDeliveryType: TicketDeliveryType;
	public url: string;
	public isFetching: boolean;

	constructor(props) {
		super(props);
	}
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
