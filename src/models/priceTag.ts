import { Record } from 'immutable';
import Currency from './currency';

class PriceTag extends Record(
	{
		currency: null,
		discount: 0,
		discountInPercent: 0,
		originalPrice: 0,
		price: 0,
	},
	'PriceTag',
) {
	public price: number;
	public originalPrice: number;
	public discount: number;
	public discountInPercent: number;
	public currency: Currency;
}
export default PriceTag;
