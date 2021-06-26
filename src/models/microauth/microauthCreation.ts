import { Record } from 'immutable';
import CardDetails from 'Models/AMBooking/cardDetails';

class MicroauthCreation extends Record(
	{
		email: '',
		paymentDetails: new CardDetails(),
		paymentGatewayCode: null,
		paymentTransactionId: null,
	},
	'MicroauthCreation',
) {
	public email: string;
	public paymentDetails: CardDetails;
	public paymentGatewayCode: string;
	public paymentTransactionId: number;
}

export default MicroauthCreation;
