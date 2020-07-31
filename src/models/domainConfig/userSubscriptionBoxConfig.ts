import { Record } from 'immutable';

class UserSubscriptionBoxConfig extends Record(
	{
		show: false,
	},
	'User Subscription Box',
) {
	public show: boolean;
}

export default UserSubscriptionBoxConfig;
