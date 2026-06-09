import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getPeopleDisplayDescription } from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getCartCheckoutDiscount,
	getCashbackAmount,
	getConversionString,
	getCurrency,
	getDiscount,
	getInventoryDiscount,
	getOriginalPrice,
	getPricePayable,
	getPriceSaved,
	getUserBillableCurrency,
	getUserBillablePrice,
	getUserBillablePriceV2,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { useCardCurrencyCharge } from './useCardCurrencyCharge';

export const useBreakupContext = ({
	id,
	showTourIdBasedBreakup,
}: {
	id?: string;
	showTourIdBasedBreakup?: boolean;
} = {}) => {
	const { booking, breakup, pricing } = useBookingState({ id });
	const currencyMap = useAppSelector(state => getCurrenciesMap(state));
	const paxTypes = useAppSelector(getAllPaxTypes);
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
	const peopleDisplayDesc = getPeopleDisplayDescription({
		booking,
		pricing,
		paxTypes,
	});
	const originalPrice = getOriginalPrice(breakup);
	const originalPriceAsString = formatPrice(originalPrice, currency);
	const creditAndPurchaseDiscount = formatPrice(
		cashbackAmount - pricePayable,
		currency,
	);
	const userBillableCurrencyCode = getUserBillableCurrency(breakup);
	const userBillableCurrency = userBillableCurrencyCode
		? currencyMap?.[userBillableCurrencyCode]
		: {};
	const userBillablePrice = getUserBillablePrice(breakup);
	const userBillablePriceAsString = formatPrice(
		userBillablePrice,
		userBillableCurrency,
	);

	const userBillablePriceV2 = getUserBillablePriceV2(breakup);

	const isDiscountedTour =
		(promoCodeDiscount && promoCodeDiscount > 0) ||
		(cartDiscount && cartDiscount > 0) ||
		inventoryDiscount > 0;

	const { isCardCurrencyChargeExperimentTreatment } = useCardCurrencyCharge({
		hasFeeDiscountSection: isDiscountedTour,
		skipExperimentTracking: true,
	});

	return {
		breakup,
		currency,
		currencyMap,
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
		cartDiscount,
		cartDiscountAsString,
		pricePayable,
		userBillableCurrency,
		userBillablePrice,
		userBillablePriceAsString,
		userBillableCurrencyCode,
		billablePrice,
		userBillablePriceV2,
		isDiscountedTour,
		isCardCurrencyChargeExperimentTreatment,
	};
};
