import { Record } from 'immutable';
import PaymentDetails from '../AMBooking/paymentDetails';

class MicroauthCreation extends Record(
	{
		email: '',
		paymentDetails: new PaymentDetails(),
		paymentGatewayCode: null,
		paymentTransactionId: null,
	},
	'MicroauthCreation',
) {
	public email: string;
	public paymentDetails: PaymentDetails;
	public paymentGatewayCode: string;
	public paymentTransactionId: number;
}

export default MicroauthCreation;
