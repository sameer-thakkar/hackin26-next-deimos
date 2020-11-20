import { Record } from 'immutable';

class SecurePaymentVerification extends Record(
	{
		performRedirect: null,
		redirectUrl: null,
		redirectType: null,
	},
	'Banner',
) {
	public performRedirect: boolean;
	public redirectUrl: string;
	public redirectType: string;
}

export default SecurePaymentVerification;
