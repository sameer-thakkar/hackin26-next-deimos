import { Record } from 'immutable';
import Currency from './currency';

class Country extends Record({
	code: null,
	currency: null,
	displayName: null,
}) {
	public code: string;
	public displayName: string;
	public currency: Currency;

	constructor(props) {
		super(props);
	}
}

export default Country;
