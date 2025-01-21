import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { arrayMedian } from 'Utils/arrayUtils';
import { getCalendarInventories } from 'Utils/stateUtils';

interface UseIsBestPriceAvailabeProps {
	productID: string;
}

export const useIsBestPriceAvailabe = ({
	productID,
}: UseIsBestPriceAvailabeProps) => {
	const { inventoryData } = useSelector(state => {
		return {
			inventoryData: getCalendarInventories(state, productID),
		};
	});
	const priceOf = (inventory: any) => {
		if (!inventory) return Number.MAX_SAFE_INTEGER;
		return inventory?.listingPrice;
	};

	const isBestPriceAvialable = useCallback(
		({ listingPrice }: { listingPrice: number }) => {
			const getMedianPrice = () => {
				const priceList = new Set();
				let { inventoryMap } = inventoryData;
				let minInventoryMap = new Map(Object.entries(inventoryMap));

				minInventoryMap.forEach(inv => {
					const price = priceOf(inv);
					priceList.add(price);
				});

				// @ts-expect-error TS(2802): Type 'Set<unknown>' can only be iterated through w... Remove this comment to see the full error message
				let median = arrayMedian([...priceList]);

				// Don't show the only price as discounted
				if (priceList.size === 1) median -= 1;
				return median;
			};
			return listingPrice <= getMedianPrice();
		},
		[inventoryData],
	);

	return isBestPriceAvialable;
};
