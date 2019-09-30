import { Record } from 'immutable';

class SecurePaymentVerification extends Record(
	{
		performRedirect: null,
		redirectUrl: null,
	},
	'Banner',
) {
	public performRedirect: boolean;
	public redirectUrl: string;
}

export default SecurePaymentVerification;
