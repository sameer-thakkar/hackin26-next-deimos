import { getFlexiTours } from 'Utils/bookingFlowUtils';
import { takeOutKeys } from 'Utils/gen';

import {
	FLEXIBLE_START_TIME,
	FREE_GUIDED_TOUR_GROUP_EXPERIMENT,
	INVENTORY_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

export const getDuration = (duration: any, inventoryType: any) => {
	if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION) {
		return strings.formatString(strings.VPVD_FIXED, duration);
	} else if (inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION) {
		// should be null for desktop, handled outside
		return strings.VPVD_FIX_FLEXI;
	} else if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
	) {
		// should be null for desktop, handled outside.
		return strings.VPVD_FLEXI_FLEXI;
	} else if (inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION) {
		return strings.formatString(strings.VPVD_FIXED, duration);
	}
	return null;
};

export const getOpenCloseTime = (
	startTime: any,
	endTime: any,
	inventoryType: any,
) => {
	if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION) {
		return null;
	} else if (inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION) {
		return endTime
			? strings.formatString(strings.VPVS_CLOSES_AT, endTime)
			: null;
	} else if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ||
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION
	) {
		if (startTime && endTime) {
			return strings.formatString(
				strings.VPVS_OPERATING_HOURS,
				startTime,
				endTime,
			);
		} else if (startTime) {
			return strings.formatString(strings.OPENS_AT, startTime);
		} else if (endTime) {
			return strings.formatString(strings.VPVS_CLOSES_AT, endTime);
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

export const isFreeGuidedTour = (productId: string, tourId: string) => {
	/*
	// TODO: add statsig check, & return default bool
	*/
	const freeGuidedTourData = (
		FREE_GUIDED_TOUR_GROUP_EXPERIMENT as Record<string, any>
	)[productId];
	return Array.isArray(freeGuidedTourData?.free_guided_tours)
		? freeGuidedTourData.free_guided_tours.includes(Number(tourId))
		: false;
};

export const isFreeGuidedTourGroup = (productId: string) => {
	/*
	// TODO: add statsig check, & return default bool
	*/
	const freeGuidedTourData = (
		FREE_GUIDED_TOUR_GROUP_EXPERIMENT as Record<string, any>
	)[productId];
	return !!freeGuidedTourData;
};
