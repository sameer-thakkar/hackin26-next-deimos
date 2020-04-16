import { Record } from 'immutable';

class LogoConfig extends Record(
	{
		logoUrl: '',
		showLogo: true,
		showPoweredLogo: false,
	},
	'Logo',
) {
	public logoUrl: string;
	public showLogo: boolean;
	public showPoweredLogo: boolean;
}

export default LogoConfig;
