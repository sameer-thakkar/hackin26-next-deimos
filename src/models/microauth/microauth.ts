import { Record } from 'immutable';
import MicroauthDetails from './microauthDetails';
import MicroauthResponse from './microauthResponse';

class Microauth extends Record(
	{
		microauthDetails: new MicroauthDetails(),
		microauthVerificationStatus: new MicroauthResponse(),
	},
	'Microauth',
) {
	public microauthDetails: MicroauthDetails;
	public microauthVerificationStatus: MicroauthResponse;
}

export default Microauth;
