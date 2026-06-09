import { useCallback } from 'react';
import { shallowEqual } from 'react-redux';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getListingPrice, getPriceTag } from 'Utils/pricingUtils';
import { getSavingsPercent } from 'Utils/productUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';

import type { TRootState } from 'ReduxTypes/rootState';

import type { ProductListingPrice, SelectedInventory } from '../types';

interface GetPriceAndDiscountProps {
	selectedVariantInventory: SelectedInventory;
	productListingPrice: ProductListingPrice;
}

interface UseGetPriceAndDiscountProps {
	productID: string;
}
interface Slot {
	startTime?: string;
}

export const useGetPriceAndDiscount = ({
	productID,
}: UseGetPriceAndDiscountProps) => {
	const { pricing, booking } = useAppSelector(
		(state: TRootState) => ({
			pricing: getPricing(state, productID),
			booking: getBooking(state, productID),
		}),
		shallowEqual,
	);

	const { selectedTourId, selectedDate, selectedTime } = booking ?? {};

	// reason behind this: https://github.com/headout/next-deimos/blob/master/src/containers/desktop/TimeList/timeList.tsx#L490
	const tourInventory =
		pricing?.inventoryMapByTourDate?.[String(selectedTourId)] ||
		pricing?.inventoryMapByTourDate?.[parseInt(selectedTourId)];

	const inventorySlotsMapByTourDate = tourInventory?.[selectedDate];
	const isMultiTimeSlot = inventorySlotsMapByTourDate?.length > 1;
	const selectedTimeSlot = inventorySlotsMapByTourDate?.find(
		(slot: Slot) => slot?.startTime === selectedTime,
	);

	return useCallback(
		({
			selectedVariantInventory,
			productListingPrice,
		}: GetPriceAndDiscountProps) => {
			const listingPrice = getListingPrice(
				selectedVariantInventory,
				{ code: productListingPrice?.currencyCode },
				selectedVariantInventory?.hasOtherPrices,
			);
			const { currencyCode, originalPrice, finalPrice } =
				listingPrice ?? {};

			if (isMultiTimeSlot) {
				const priceTag = getPriceTag(selectedTimeSlot);
				return {
					currencyCode,
					originalPrice: priceTag?.originalPrice,
					finalPrice: priceTag?.price,
					hasScratchPrice: priceTag?.originalPrice > priceTag?.price,
					bestDiscount: Math.round(priceTag?.discountInPercent ?? 0),
				};
			}

			const hasScratchPrice = originalPrice > finalPrice;

			const bestDiscount = Math.round(
				getSavingsPercent({ originalPrice, finalPrice }),
			);

			return {
				currencyCode,
				originalPrice,
				listingPrice,
				finalPrice,
				hasScratchPrice,
				bestDiscount,
			};
		},
		[isMultiTimeSlot, selectedTimeSlot],
	);
};
