import { Record } from 'immutable';

class ListingPrice extends Record({
	bestDiscount: null,
	cashbackType: null,
	cashbackValue: null,
	currencyCode: '',
	finalPrice: 0,
	minimumPayablePrice: null,
	originalPrice: 0,
	otherPricesExist: false,
	type: null,
}) {
	public currencyCode: string;
	public originalPrice: number;
	public finalPrice: number;
	public minimumPayablePrice?: number;
	public cashbackValue: number;
	public cashbackType: string;
	public type: string;
	public otherPricesExist: boolean;
	public bestDiscount: number;

	constructor(props) {
		super(props);
	}
}

export default ListingPrice;
