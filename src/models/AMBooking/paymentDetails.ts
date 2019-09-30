import { Record } from 'immutable';

class PaymentDetails extends Record(
	{
		cardFirst6: null,
		cardFirst8: null,
		cardHolderName: null,
		cardLast4: null,
		country: null,
		token: null,
	},
	'PaymentDetails',
) {
	public token: string;
	public country: string;
	public cardHolderName: string;
	public cardFirst6: string;
	public cardFirst8: string;
	public cardLast4: string;
}

export default PaymentDetails;
