import { getPeopleDisplayDescription } from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getCashbackAmount,
	getConversionString,
	getCurrency,
	getDiscount,
	getHeadoutMembershipDiscount,
	getInventoryDiscount,
	getOriginalPrice,
	getPricePayable,
	getPriceSaved,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';

import { useBookingContext } from './BookingStateContext';

export const useBreakupContext = () => {
	const { booking, breakup, pricing } = useBookingContext();
	const currency = getCurrency(breakup);
	const pricePayable = getPricePayable(breakup);
	const priceAsString = formatPrice(pricePayable, currency);
	const billableCurrency = getBillableCurrency(breakup);
	const billablePrice = getBillablePrice(breakup);
	const billablePriceAsString = formatPrice(billablePrice, billableCurrency);
	const conversionString = getConversionString(breakup);
	const promoCodeDiscount = getDiscount(breakup);
	const inventoryDiscount = getInventoryDiscount(breakup);
	const priceSaved = getPriceSaved(breakup);
	const discountAsString = formatPrice(promoCodeDiscount, currency);
	const priceSavedAsString = formatPrice(priceSaved, currency);
	const inventoryDiscountAsString = formatPrice(inventoryDiscount, currency);
	const { localSymbol } = billableCurrency ?? {};
	const cashbackAmount = getCashbackAmount(breakup);
	const cashbackAsString = formatPrice(cashbackAmount, currency);
	const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
	const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
	const peopleDisplayDesc = getPeopleDisplayDescription(booking, pricing);
	const originalPrice = getOriginalPrice(breakup);
	const originalPriceAsString = formatPrice(originalPrice, currency);
	const creditAndPurchaseDiscount = formatPrice(
		cashbackAmount - pricePayable,
		currency,
	);
	const membershipDiscount = getHeadoutMembershipDiscount(breakup);
	const membershipDiscountAsString = formatPrice(
		membershipDiscount,
		currency,
	);

	return {
		breakup,
		currency,
		priceAsString,
		billableCurrency,
		billablePriceAsString,
		currencySymbol: localSymbol,
		conversionString,
		promoCodeDiscount,
		discountAsString,
		inventoryDiscount,
		inventoryDiscountAsString,
		cashbackAmount,
		cashbackAsString,
		walletCreditsUsed,
		walletCreditsAsString,
		selectionText: peopleDisplayDesc,
		originalPriceAsString,
		priceSaved,
		priceSavedAsString,
		creditAndPurchaseDiscount,
		membershipDiscount,
		membershipDiscountAsString,
	};
};
