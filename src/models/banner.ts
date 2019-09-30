import { Record } from 'immutable';

class Banner extends Record(
	{
		alt: null,
		imageHtml: '',
		imageUrl: null,
		redirectUrl: '',
	},
	'Banner',
) {
	public imageUrl: string;
	public redirectUrl: string;
	public imageHtml?: string;
	public alt?: string;
}

export default Banner;
