import { List, Record } from 'immutable';
import GroupProfile from './groupProfile';
import PersonProfile from './personProfile';

class PeopleProfile extends Record(
	{
		groupProfile: new GroupProfile(),
		personProfiles: List<PersonProfile>([]),
		type: null,
	},
	'PeopleProfile',
) {
	public type?: string;
	public personProfiles: List<PersonProfile>;
	public groupProfile: GroupProfile;
}

export default PeopleProfile;
