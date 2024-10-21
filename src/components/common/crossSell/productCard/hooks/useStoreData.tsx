import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { getPriceProfile } from 'Utils/bookingUtils';
import { getCurrentCurrencyCode } from 'Utils/crossSell/baseUtils';
import {
	getBooking,
	getBookingTgids,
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
	getSelectionMap,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { INVENTORY_START_TYPE } from 'Constants/constants';

/**
 * selectionMap - selection map from cart store
 * bookingSelectionMap - selection map from booking store
 */
export const useStoreData = (
	tourGroupId: number,
	baseTourGroupId: string | number,
) => {
	const router = useRouter();
	const { currencyCode: routeFallbackCurrencyCode } = getQueryObjectFromUrl(
		router?.asPath,
	) as Record<string, string>;

	const {
		baseExperienceBooking,
		baseExperiencePricing,
		baseExperienceSelectedDate,
		bookingTgids,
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
		bookingSelectionMap,
		stateCurrencyCode,
	} = useSelector(state => {
		let checkoutMetadata = null;
		const selectedTourId = getCartItemSelectedTourId(state, tourGroupId);
		const baseExperienceBooking = getBooking(state, baseTourGroupId);
		const baseExperiencePricing = getPricing(state, baseTourGroupId);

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
			baseExperienceBooking,
			baseExperiencePricing,
			baseExperienceSelectedDate: getSelectedDate(state, baseTourGroupId),
			bookingTgids: getBookingTgids(state),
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
			selectedVariantId: getCartItemSelectedVariant(state, tourGroupId),
			selectionMap: getCartItemSelectionMap(state, tourGroupId),
			stateCurrencyCode: getCurrentCurrency(state),
			bookingSelectionMap: getSelectionMap(state, tourGroupId) ?? null,
			productCalendarInventoryData: getCalendarInventories(
				state,
				tourGroupId,
			),
		};
	});

	const baseExperiencePriceProfile = useMemo(() => {
		if (baseExperienceBooking && baseExperiencePricing) {
			return getPriceProfile(
				baseExperiencePricing,
				baseExperienceBooking,
			);
		}

		return null;
	}, [baseExperienceBooking, baseExperiencePricing]);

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
		baseExperienceBooking,
		baseExperiencePriceProfile,
		baseExperiencePricing,
		baseExperienceSelectedDate,
		bookingTgids,
		checkoutMetadata,
		currencyCode,
		groupSize,
		isFlexibleStart,
		isPriceFetching,
		isProductFetching,
		language,
		pricingDetails,
		productCalendarInventoryData,
		productDetails,
		selectedDate,
		selectedInventoryType,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		bookingSelectionMap,
	};
};
