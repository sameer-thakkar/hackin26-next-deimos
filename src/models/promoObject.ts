import { Record } from 'immutable';

class PromoObject extends Record(
	{
		appliedPromoCode: '',
		isApplied: false,
		promoCode: '',
		shallApplyPromoCode: false,
	},
	'PromoObject',
) {
	public promoCode: string;
	public isApplied: boolean;
	public appliedPromoCode: string;
	public shallApplyPromoCode: boolean;
}

export default PromoObject;
