import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { getCurrentCurrencyCode } from 'Utils/crossSell/baseUtils';
import {
	getCalendarInventories,
	getCartItemGroupSize,
	getCartItemSelectedDate,
	getCartItemSelectedTime,
	getCartItemSelectedTourId,
	getCartItemSelectedVariant,
	getCartItemSelectionMap,
	getCheckoutMetadataById,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getIsProductFetching,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { INVENTORY_START_TYPE } from 'Constants/constants';

export const useStoreData = (
	tourGroupId: number,
	baseTourGroupId: string | number,
) => {
	const router = useRouter();
	const { currencyCode: routeFallbackCurrencyCode } = getQueryObjectFromUrl(
		router?.asPath,
	) as Record<string, string>;

	const {
		checkoutMetadata,
		groupSize,
		isPriceFetching,
		isProductFetching,
		language,
		pricingDetails,
		productCalendarInventoryData,
		productDetails,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		baseExperienceSelectedDate,
		stateCurrencyCode,
	} = useSelector(state => {
		let checkoutMetadata = null;
		const selectedTourId = getCartItemSelectedTourId(state, tourGroupId);

		if (selectedTourId) {
			const checkoutMetadataById = getCheckoutMetadataById({
				state,
				id: tourGroupId,
			});

			if (checkoutMetadataById?.[selectedTourId]) {
				checkoutMetadata = getCheckoutMetadataById({
					state,
					id: tourGroupId,
				})?.[selectedTourId];
			}
		}

		return {
			baseExperienceSelectedDate: getSelectedDate(state, baseTourGroupId),
			checkoutMetadata,
			groupSize: getCartItemGroupSize(state, tourGroupId),
			isPriceFetching: getPriceFetchingStatus(state, tourGroupId),
			isProductFetching: getIsProductFetching(state, tourGroupId),
			language: getCurrentLanguageCode(state),
			pricingDetails: getPricing(state, tourGroupId) ?? null,
			productDetails: getProduct(state, tourGroupId),
			selectedDate: getCartItemSelectedDate(state, tourGroupId),
			selectedTime: getCartItemSelectedTime(state, tourGroupId),
			selectedTourId,
			selectionMap: getCartItemSelectionMap(state, tourGroupId),
			selectedVariantId: getCartItemSelectedVariant(state, tourGroupId),
			productCalendarInventoryData: getCalendarInventories(
				state,
				tourGroupId,
			),
			stateCurrencyCode: getCurrentCurrency(state),
		};
	});

	const selectedInventoryType = useMemo(() => {
		const { tourMap } = pricingDetails ?? {};
		return tourMap?.[selectedTourId]?.[0]?.inventoryType;
	}, [selectedTourId, pricingDetails]);

	const isFlexibleStart = useMemo(() => {
		return Boolean(
			selectedInventoryType?.startsWith(
				INVENTORY_START_TYPE.FLEXIBLE_START,
			),
		);
	}, [selectedInventoryType]);

	const currencyCode = getCurrentCurrencyCode(
		stateCurrencyCode,
		routeFallbackCurrencyCode,
	);

	return {
		baseExperienceSelectedDate,
		checkoutMetadata,
		groupSize,
		isPriceFetching,
		isProductFetching,
		language,
		pricingDetails,
		productCalendarInventoryData,
		productDetails,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		selectedInventoryType,
		isFlexibleStart,
		currencyCode,
	};
};
