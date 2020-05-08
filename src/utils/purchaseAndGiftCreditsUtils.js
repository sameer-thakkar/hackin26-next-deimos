import {
	PRODUCT_TAG_TYPE,
	SLAB_TAB,
	SLAB_DISCOUNT_CONTAINER_COLORS,
	SLAB_TEXT_DISCOUNT_COLORS,
} from 'Constants/constants';

export const getSlabsAndDenominationInformation = ({
	creditsDiscountedSlabs,
	creditsDiscountedDenominations,
	selectedCurrency,
	isGiftCreditToggle,
}) => {
	const denominationsForCurrency = creditsDiscountedDenominations
		.getIn([
			isGiftCreditToggle
				? PRODUCT_TAG_TYPE.GIFT_CREDIT
				: PRODUCT_TAG_TYPE.SELF_CREDIT,
			selectedCurrency,
		])
		.map(denomination => denomination.get('amount'));
	const slabsObject = creditsDiscountedSlabs.getIn([
		isGiftCreditToggle
			? PRODUCT_TAG_TYPE.GIFT_CREDIT
			: PRODUCT_TAG_TYPE.SELF_CREDIT,
		selectedCurrency,
	]);
	const slabsAndDiscountRelation = slabsObject.map((slabs, key) => {
		return {
			denomination: denominationsForCurrency.get(key),
			discountTextColor: SLAB_TEXT_DISCOUNT_COLORS[key],
			discountContainerColor: SLAB_DISCOUNT_CONTAINER_COLORS[key],
			slabType: SLAB_TAB.FIXED,
			booster: key === 2,
			...slabs.toJS(),
		};
	});
	return slabsAndDiscountRelation.push({
		slabType: SLAB_TAB.CUSTOM,
		discountTextColor: SLAB_TEXT_DISCOUNT_COLORS[3],
		discountContainerColor: SLAB_DISCOUNT_CONTAINER_COLORS[3],
		booster: false,
	});
};

export const getDiscountSlabForAmount = (amount, slabsObject) => {
	return slabsObject.map();
};
