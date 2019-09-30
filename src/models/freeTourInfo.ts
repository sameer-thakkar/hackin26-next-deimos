import { Record } from 'immutable';

class FreeTourInfo extends Record(
	{
		id: null,
		name: '',
		biLink: '',
		discount: null,
		code: null,
	},
	'Banner',
) {
	public id: number;
	public name: string;
	public biLink: string;
	public discount: number;
	public code: string;
}

export default FreeTourInfo;
