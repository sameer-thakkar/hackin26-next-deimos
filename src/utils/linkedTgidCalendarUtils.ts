import { sortDateArray } from 'Utils/dateUtils';

import {
	getLinkedTgidConfig,
	getPartnerTgid,
	getTgidForDate,
} from 'Constants/linkedTgids';

interface InventoryData {
	inventoryMap: Record<string, any>;
	sortedInventoryDates: string[];
	fromDate: string;
	toDate: string;
	currency: string;
}

/**
 * Merge inventory maps from two linked TGIDs based on date cutoff.
 * Each date's inventory comes from the TGID that should handle that date.
 */
export const mergeLinkedCalendarInventories = (
	currentTgid: string | number,
	primaryInventory: InventoryData | null,
	partnerInventory: InventoryData | null,
): InventoryData | null => {
	if (!primaryInventory && !partnerInventory) return null;
	if (!primaryInventory) return partnerInventory;
	if (!partnerInventory) return primaryInventory;

	const config = getLinkedTgidConfig(currentTgid);
	if (!config) return primaryInventory;

	const mergedInventoryMap: Record<string, any> = {};

	// Combine all dates from both inventories
	const allDates = new Set([
		...Object.keys(primaryInventory.inventoryMap),
		...Object.keys(partnerInventory.inventoryMap),
	]);

	// For each date, use inventory from the TGID that should handle that date
	allDates.forEach(date => {
		const targetTgid = getTgidForDate(currentTgid, date);
		const isCurrentTgidTarget = targetTgid === String(currentTgid);

		// Use inventory from the appropriate source
		const sourceInventory = isCurrentTgidTarget
			? primaryInventory.inventoryMap[date]
			: partnerInventory.inventoryMap[date];

		if (sourceInventory) {
			// Tag the inventory with source TGID for redirect logic
			mergedInventoryMap[date] = {
				...sourceInventory,
				_sourceTgid: targetTgid,
			};
		}
	});

	const sortedInventoryDates = sortDateArray(Object.keys(mergedInventoryMap));

	return {
		inventoryMap: mergedInventoryMap,
		sortedInventoryDates,
		fromDate: sortedInventoryDates[0] || primaryInventory.fromDate,
		toDate:
			sortedInventoryDates[sortedInventoryDates.length - 1] ||
			primaryInventory.toDate,
		currency: primaryInventory.currency,
	};
};

/**
 * Selector to get merged calendar inventories for linked TGIDs.
 * If the TGID is not linked, returns the standard inventory data.
 */
export const getLinkedCalendarInventories = (
	state: any,
	productId: string | number,
): InventoryData | null => {
	const primaryInventory =
		state?.calendarInvsStore?.byProductId?.[String(productId)];

	const partnerTgid = getPartnerTgid(productId);
	if (!partnerTgid) return primaryInventory;

	const partnerInventory =
		state?.calendarInvsStore?.byProductId?.[partnerTgid];

	return mergeLinkedCalendarInventories(
		productId,
		primaryInventory,
		partnerInventory,
	);
};

/**
 * Check if both linked calendars are being fetched
 */
export const getLinkedCalendarFetchStatus = (
	state: any,
	id: string | number,
): boolean => {
	const primaryFetching = state?.calendarInvsStore?.isFetching?.[String(id)];

	const config = getLinkedTgidConfig(id);
	if (!config) {
		return Boolean(primaryFetching);
	}

	const partnerTgid = getPartnerTgid(id);
	const partnerFetching = partnerTgid
		? state?.calendarInvsStore?.isFetching?.[partnerTgid]
		: false;

	return Boolean(primaryFetching) || Boolean(partnerFetching);
};
