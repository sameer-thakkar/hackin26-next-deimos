import { Record } from 'immutable';

class LinksConfig extends Record(
	{
		redirectUrl: '',
	},
	'Links',
) {
	public redirectUrl: string;
}

export default LinksConfig;
