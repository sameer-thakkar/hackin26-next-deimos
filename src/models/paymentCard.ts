import { Record } from 'immutable';

class PaymentCard extends Record(
	{
		addressCity: '',
		addressCountry: '',
		addressLine1: '',
		addressLine2: '',
		addressState: '',
		addressZip: '',
		cardHolderName: '',
		cardNumber: '',
		cvv: '',
		month: '',
		year: '',
	},
	'PaymentCard',
) {
	public cardHolderName: '';
	public cardNumber: '';
	public month: '';
	public year: '';
	public cvv: '';
	public addressLine1?: string;
	public addressLine2?: string;
	public addressCity?: string;
	public addressState?: string;
	public addressCountry?: string;
	public addressZip?: string;
}

export default PaymentCard;
