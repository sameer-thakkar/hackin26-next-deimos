import { Record } from 'immutable';

class SEOConfig extends Record(
	{
		indexDomain: false,
	},
	'SEO',
) {
	public indexDomain: boolean;
}

export default SEOConfig;
