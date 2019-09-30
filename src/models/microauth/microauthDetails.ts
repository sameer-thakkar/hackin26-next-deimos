import { Record } from 'immutable';

class MicroauthDetails extends Record(
	{
		currencySymbol: null,
		id: null,
		scale: 2,
		status: 'PENDING',
		maxAttempts: 3,
		remainingAttempts: 3,
	},
	'MicroauthDetails',
) {
	public currencySymbol: string;
	public id: number;
	public scale: number;
	public status: string;
	public maxAttempts: number;
	public remainingAttempts: number;
}

export default MicroauthDetails;
