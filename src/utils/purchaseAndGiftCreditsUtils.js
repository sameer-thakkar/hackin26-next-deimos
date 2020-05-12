import {
	SLAB_TAB,
	SLAB_DISCOUNT_CONTAINER_COLORS,
	SLAB_TEXT_DISCOUNT_COLORS,
	PRODUCT_TAG_TYPE,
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
		if (end === null && amount >= start) {
			discountPercentForCustomAmount = discountPercent;
			return null;
		}
		if (amount >= start && amount < end) {
			discountPercentForCustomAmount = discountPercent;
			return null;
		}
	});
	return discountPercentForCustomAmount;
};

export const priceWithCurrencySymbol = (currencySymbol, amount) =>
	`${currencySymbol}${amount}`;

export const payableCredits = (
	discountPercent,
	amount,
	currencyPrecision = 2,
) => {
	const totalAmountWithoutFormatting =
		amount - (discountPercent * amount) / 100;
	// console.log(totalAmountWithoutFormatting, discountPercent, amount);
	return totalAmountWithoutFormatting % 1 === 0
		? totalAmountWithoutFormatting
		: Gen.toFixedWithoutRounding(
				parseFloat(`${totalAmountWithoutFormatting}`),
				currencyPrecision,
		  );
};

export const gainedCredits = (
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

export const getCurrenciesOptionsForDropdown = (
	supportedCurrencyCodes,
	currenciesMap,
) => {
	const getLocalSymbol = code => currenciesMap.getIn([code, 'localSymbol']);
	return supportedCurrencyCodes.map(code => {
		return {
			value: code,
			label:
				getLocalSymbol(code) === code
					? code
					: `${getLocalSymbol(code)} ${code}`,
		};
	});
};

export const getCurrentCurrencyValue = (options, selectedCurrency) => {
	let selectedIndex = -1;
	let optionsObj = options;
	if (options.size) {
		optionsObj = options.toJS();
	}
	for (let i = 0; i < optionsObj.length; i++) {
		if (optionsObj[i].value === selectedCurrency) {
			selectedIndex = i;
			break;
		}
	}
	return optionsObj[selectedIndex];
};

export const getAmountPayableFromCustomSlab = (
	{ denomination, discountPercent },
	currencyPrecision,
) => payableCredits(discountPercent, denomination, currencyPrecision);

export const getRequestParams = (
	selectedCurrency,
	lang,
	isGiftCreditProduct,
	credits,
) => ({
	amount: credits,
	currencyCode: selectedCurrency,
	bookingType: isGiftCreditProduct
		? PRODUCT_TAG_TYPE.GIFT_CREDIT
		: PRODUCT_TAG_TYPE.SELF_CREDIT,
	lang,
});
