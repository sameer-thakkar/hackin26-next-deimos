import { Record } from 'immutable';

class TermsOfUsageConfig extends Record(
	{
		show: true,
		link: '/terms-of-use',
	},
	'Terms Of Usage',
) {
	public show: boolean;
	public link: string;
}

export default TermsOfUsageConfig;
