import { getFlexiTours } from 'Utils/bookingFlowUtils';
import { takeOutKeys } from 'Utils/gen';
import type { TIntlAdapter } from 'I18n/types';

import {
	FLEXIBLE_START_TIME,
	GEO_RESTRICTED_COUNTRIES,
	GEO_RESTRICTED_TGIDS,
	INVENTORY_TYPE,
} from 'Constants/constants';

export const getDuration = (
	duration: any,
	inventoryType: any,
	intl: TIntlAdapter,
) => {
	if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION) {
		return intl.formatMessage('VPVD_FIXED', duration);
	} else if (inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION) {
		// should be null for desktop, handled outside
		return intl.t('VPVD_FIX_FLEXI');
	} else if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
	) {
		// should be null for desktop, handled outside.
		return intl.t('VPVD_FLEXI_FLEXI');
	} else if (inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION) {
		return intl.formatMessage('VPVD_FIXED', duration);
	}
	return null;
};

export const getOpenCloseTime = (
	startTime: any,
	endTime: any,
	inventoryType: any,
	intl: TIntlAdapter,
) => {
	if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION) {
		return null;
	} else if (inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION) {
		return endTime ? intl.formatMessage('VPVS_CLOSES_AT', endTime) : null;
	} else if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ||
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION
	) {
		if (startTime && endTime) {
			return intl.formatMessage(
				'VPVS_OPERATING_HOURS',
				startTime,
				endTime,
			);
		} else if (startTime) {
			return intl.formatMessage('OPENS_AT', startTime);
		} else if (endTime) {
			return intl.formatMessage('VPVS_CLOSES_AT', endTime);
		}
	}
	return null;
};

export const getVariantList = (
	pricing: any,
	selectedDate: any,
	selectedTime: any,
) => {
	// Todo: Fix this. This function can be simplified now since we no longer need to sort these.
	const { inventoryMap, inventoryMapByDateTime, tourMap } = pricing;
	const allTourKeys = tourMap ? takeOutKeys(tourMap) : [];
	// @ts-expect-error TS(7034): Variable 'availableVariants' implicitly has type '... Remove this comment to see the full error message
	const availableVariants = [];
	let unavailableVariants = [];
	if (selectedDate && selectedTime) {
		const datedInventory = inventoryMap?.[selectedDate];
		if (
			selectedTime === FLEXIBLE_START_TIME ||
			(getFlexiTours(tourMap) as any)?.length > 1
		) {
			const flexiTours = getFlexiTours(tourMap);
			const tourIdsWithFlexibleTime = flexiTours
				? takeOutKeys(flexiTours)
				: [];
			Object.keys(datedInventory)
				.filter(x => tourIdsWithFlexibleTime.indexOf(String(x)) !== -1)
				.forEach(tourKey => {
					const tourId = String(tourKey);
					availableVariants.push({
						id: tourId,
						isAvailable: true,
					});
				});
		} else {
			const filteredInventoryByTime = inventoryMapByDateTime?.[
				selectedDate
			]?.[selectedTime]
				? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
				: [];
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach((inv: any) => {
					const variantId = String(inv?.tourId);
					availableVariants.push({
						id: variantId,
						isAvailable: true,
					});
				});
			}
		}
		// @ts-expect-error TS(7005): Variable 'availableVariants' implicitly has an 'an... Remove this comment to see the full error message
		const availableVariantKeys = availableVariants.map(
			variant => variant.id,
		);
		const unavailableVariantKeys = allTourKeys
			.filter(x => !availableVariantKeys.includes(x))
			.sort((a, b) => Number((a as any).id) - Number((b as any).id));

		unavailableVariants = unavailableVariantKeys
			.map(id => {
				const variantId = String(id);
				return {
					id: variantId,
					isAvailable: false,
				};
			})
			.sort(
				(a, b) =>
					Number((b as any).isNextAvailable) -
					Number((a as any).isNextAvailable),
			);
	} else {
		return null;
	}
	// @ts-expect-error TS(7005): Variable 'availableVariants' implicitly has an 'an... Remove this comment to see the full error message
	return availableVariants.concat(unavailableVariants);
};

export const getPrefixedTourName = (tour: any) => {
	if (!tour) return '';

	const { name, parentProductName, primaryVariantName } = tour;
	const localisedName = primaryVariantName || name;

	return parentProductName
		? `${parentProductName}: ${localisedName}`
		: localisedName;
};

export const isFreeGuidedTour = (_productId: string, _tourId: string) => {
	/*
	// TODO: remove this during freeGT code cleanup
	*/
	return false;
};

export const isFreeGuidedTourGroup = (_productId: string) => {
	/*
	// TODO: remove this during freeGT code cleanup
	*/
	return false;
};

export const isGeoRestrictedTgid = (props: {
	countryCode: string;
	tgid: string;
}): boolean => {
	return (
		GEO_RESTRICTED_COUNTRIES.includes(props.countryCode.toUpperCase()) &&
		GEO_RESTRICTED_TGIDS.includes(props.tgid)
	);
};
