import {
	SLAB_TAB,
	SLAB_DISCOUNT_CONTAINER_COLORS,
	SLAB_TEXT_DISCOUNT_COLORS,
} from 'Constants/constants';
import Gen from 'Utils/gen';

export const getSlabsAndDenominationInformation = ({
	creditsDiscountedSlabs,
	creditsDiscountedDenominations,
	selectedCurrency,
}) => {
	const denominationsForCurrency = creditsDiscountedDenominations
		.get(selectedCurrency)
		.map(denomination => denomination.get('amount'));
	const slabsObject = creditsDiscountedSlabs.get(selectedCurrency);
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
	let discountPercentForCustomAmount = 0;
	slabsObject.map(slab => {
		const { start, end, discountPercent } = slab;
		if (amount > start && amount <= end) {
			discountPercentForCustomAmount = discountPercent;
			return null;
		}
	});
	return discountPercentForCustomAmount;
};

export const priceWithCurrencySymbol = (currencySymbol, amount) =>
	`${currencySymbol}${amount}`;

export const totalCredits = (
	discountPercent,
	amount,
	currencyPrecision = 2,
) => {
	const totalAmountWithoutFormatting =
		amount + (discountPercent * amount) / 100;
	return totalAmountWithoutFormatting % 1 === 0
		? totalAmountWithoutFormatting
		: Gen.toFixedWithoutRounding(
				parseFloat(`${totalAmountWithoutFormatting}`),
				currencyPrecision,
		  );
};

export const ifValidCurrencyCode = (currencyCode, allowedCurrencyCode) =>
	allowedCurrencyCode.includes(currencyCode);
