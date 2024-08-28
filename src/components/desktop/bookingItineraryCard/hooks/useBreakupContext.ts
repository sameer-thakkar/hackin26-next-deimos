import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { getPeopleDisplayDescription } from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getCartCheckoutDiscount,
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

export const useBreakupContext = ({
	id,
	showTourIdBasedBreakup,
}: {
	id: string;
	showTourIdBasedBreakup?: boolean;
}) => {
	const { booking, breakup, pricing } = useBookingState({ id });
	const selectedTourId = showTourIdBasedBreakup
		? booking.selectedTourId
		: null;
	const currency = getCurrency(breakup);
	const pricePayable = getPricePayable(breakup);
	const priceAsString = formatPrice(pricePayable, currency);
	const billableCurrency = getBillableCurrency(breakup);
	const billablePrice = getBillablePrice(breakup);
	const billablePriceAsString = formatPrice(billablePrice, billableCurrency);
	const conversionString = getConversionString(breakup);
	const promoCodeDiscount = getDiscount(breakup, selectedTourId);
	const cartDiscount = getCartCheckoutDiscount(breakup, selectedTourId);
	const inventoryDiscount =
		getInventoryDiscount(breakup, selectedTourId) || 0;
	const priceSaved = getPriceSaved(breakup);
	const discountAsString = formatPrice(promoCodeDiscount, currency);
	const priceSavedAsString = formatPrice(priceSaved, currency);
	const inventoryDiscountAsString = formatPrice(inventoryDiscount, currency);
	const cartDiscountAsString = formatPrice(cartDiscount, currency);
	const { localSymbol } = billableCurrency ?? {};
	const cashbackAmount = getCashbackAmount(breakup);
	const cashbackAsString = formatPrice(cashbackAmount, currency);
	const walletCreditsUsed = getWalletCreditsUsedForBooking(
		breakup,
		selectedTourId,
	);
	const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
	const peopleDisplayDesc = getPeopleDisplayDescription(booking, pricing);
	const originalPrice = getOriginalPrice(breakup);
	const originalPriceAsString = formatPrice(originalPrice, currency);
	const creditAndPurchaseDiscount = formatPrice(
		cashbackAmount - pricePayable,
		currency,
	);
	const membershipDiscount = getHeadoutMembershipDiscount(
		breakup,
		selectedTourId,
	);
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
		cartDiscount,
		cartDiscountAsString,
	};
};
