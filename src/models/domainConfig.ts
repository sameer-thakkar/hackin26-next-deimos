import { Record } from 'immutable';
import LogoConfig from 'Models/domain_config/logo';

class DomainConfig extends Record(
	{
		logo: new LogoConfig(),
		faviconUrl: '',
	},
	'DomainConfig',
) {
	public logo: LogoConfig;
	public faviconUrl: string;
}

export default DomainConfig;
