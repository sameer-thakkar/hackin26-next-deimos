import { List, Record } from 'immutable';
import Currency from './currency';
import Inventory from './inventory';

class Slots extends Record({
	currency: null,
	fromDate: null,
	slots: List<Inventory>([]),
	toDate: null,
	vendorCode: null,
}) {
	public slots: List<Inventory>;
	public currency: Currency;
	public vendorCode: string;
	public fromDate: string;
	public toDate: string;

	constructor(props) {
		super(props);
	}
}

export default Slots;
