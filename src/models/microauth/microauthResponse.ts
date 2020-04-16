import { Record } from 'immutable';

class MicroauthResponse extends Record(
	{
		msg: null,
		success: false,
	},
	'MicroauthResponse',
) {
	public msg: string;
	public success: boolean;
}

export default MicroauthResponse;
