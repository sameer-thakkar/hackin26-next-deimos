import { Record } from 'immutable';

class MicroauthRequest extends Record(
	{
		verificationAmount: null,
	},
	'MicroauthRequest',
) {
	public verificationAmount: string;
}

export default MicroauthRequest;
