import { useCallback } from 'react';

import { getListingPrice } from 'Utils/pricingUtils';
import { getSavingsPercent } from 'Utils/productUtils';

import type { ProductListingPrice, SelectedInventory } from '../types';

interface UseGetPriceAndDiscountProps {
	selectedVariantInventory: SelectedInventory;
	productListingPrice: ProductListingPrice;
}

export const useGetPriceAndDiscount = () => {
	return useCallback(
		({
			selectedVariantInventory,
			productListingPrice,
		}: UseGetPriceAndDiscountProps) => {
			const listingPrice = getListingPrice(
				selectedVariantInventory,
				{ code: productListingPrice?.currencyCode },
				selectedVariantInventory?.hasOtherPrices,
			);

			const { currencyCode, originalPrice, finalPrice } =
				listingPrice ?? {};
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
		[],
	);
};
