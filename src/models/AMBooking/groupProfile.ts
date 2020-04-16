import { Record } from 'immutable';

class GroupProfile extends Record(
	{
		people: null,
	},
	'GroupProfile',
) {
	public people: number;
}

export default GroupProfile;
