import { Record } from 'immutable';

class Language extends Record({
	code: '',
	displayName: '',
	name: '',
}) {
	public code: string;
	public displayName: string;
	public name: string;
}

export default Language;
