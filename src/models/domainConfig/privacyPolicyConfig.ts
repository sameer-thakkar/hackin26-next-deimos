import { Record } from 'immutable';

class PrivacyPolicyConfig extends Record(
	{
		show: true,
		link: '/privacy-policy',
	},
	'Privacy Policy',
) {
	public show: boolean;
	public link: string;
}

export default PrivacyPolicyConfig;
