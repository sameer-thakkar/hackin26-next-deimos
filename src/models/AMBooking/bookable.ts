import { Record } from 'immutable';

/**
 * FIXME: not adding `count` in body as its a reserved variable
 */

class Bookable extends Record(
	{
		bookableId: '',
		count: null,
		unitPrice: null,
	},
	'Bookable',
) {
	public bookableId: string;
	public unitPrice: number;
}

export default Bookable;
