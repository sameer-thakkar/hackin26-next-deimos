import { Record } from 'immutable';
import CardDetails from './cardDetails';

class PaymentDetails extends Record(
	{
		cardDetails: new CardDetails(),
		couponCode: null,
		externalPaymentSourceInfo: null,
		paymentGateway: null,
		paymentMethod: null,
		usingHeadoutWalletPay: Boolean,
	},
	'PaymentDetails',
) {
	public cardDetails: CardDetails;
	public couponCode: string;
	public externalPaymentSourceInfo: object;
	public paymentGateway: string;
	public paymentMethod: string;
	public usingHeadoutWalletPay: boolean;
}

export default PaymentDetails;
