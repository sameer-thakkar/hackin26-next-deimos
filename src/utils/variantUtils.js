import {
	CANCELLATION_INSURANCE_TOUR_TAG_PREFIX,
	FLEXIBLE_START_TIME,
	INVENTORY_TYPE,
	PRODUCT_TAG_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { removeSubArrayFromArray, takeOutKeys } from 'Utils/gen';
import { getFlexiTours } from 'Utils/bookingFlowUtils';
import { List } from 'immutable';

export const getDuration = (duration, inventoryType) => {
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

export const getOpenCloseTime = (startTime, endTime, inventoryType) => {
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
			return strings.formatString(strings.VPVS_STARTS, startTime);
		} else if (endTime) {
			return strings.formatString(strings.VPVS_CLOSES, endTime);
		}
	}
	return null;
};

export const getAllCancellationInsuranceIdsMap = tourMap => {
	let cancellationInsuranceIdsMap = [];
	tourMap.forEach(tour => {
		let cancellationInsuranceTourId = null;
		const cancellationInsuranceTourIdTag = tour
			.getIn([0, 'tags'])
			.filter(tag =>
				tag.includes(CANCELLATION_INSURANCE_TOUR_TAG_PREFIX),
			);
		if (
			cancellationInsuranceTourIdTag &&
			cancellationInsuranceTourIdTag.size > 0
		) {
			const originalTourId = tour.getIn([0, 'id']);
			cancellationInsuranceTourId = cancellationInsuranceTourIdTag
				.get('0')
				.match(/^CANCELLATION-INSURANCE-TOUR-ID-([0-9]*)$/)[1];
			cancellationInsuranceIdsMap.push({
				originalTourId: originalTourId,
				cancellationInsuranceTourId: cancellationInsuranceTourId,
			});
		}
	});
	return cancellationInsuranceIdsMap;
};

export const getCancellationInsuranceIdsMap = (tourMap, selectedTourId) => {
	const cancellationInsuranceIdsMap = getAllCancellationInsuranceIdsMap(
		tourMap,
	);
	const cancellationInsuranceMap =
		cancellationInsuranceIdsMap && cancellationInsuranceIdsMap.length > 0
			? cancellationInsuranceIdsMap.find(
					({ originalTourId, cancellationInsuranceTourId }) =>
						String(originalTourId) === String(selectedTourId) ||
						String(cancellationInsuranceTourId) ===
							String(selectedTourId),
			  )
			: {};
	return cancellationInsuranceMap ? cancellationInsuranceMap : {};
};

export const getCancellationInsuranceTours = tourMap =>
	getAllCancellationInsuranceIdsMap(tourMap).map(
		({ cancellationInsuranceTourId }) => cancellationInsuranceTourId,
	);

export const getVariantList = (pricing, selectedDate, selectedTime) => {
	// Todo: Fix this. This function can be simplified now since we no longer need to sort these.
	const { inventoryMap, inventoryMapByDateTime, tourMap } = pricing;
	const allTourKeys = tourMap ? takeOutKeys(tourMap) : [];
	const availableVariants = [];
	let unavailableVariants = [];
	const cancellationInsuranceTours = getCancellationInsuranceTours(tourMap);
	const allKeys = removeSubArrayFromArray(
		allTourKeys,
		cancellationInsuranceTours,
	);
	if (selectedDate && selectedTime) {
		const datedInventory = inventoryMap.get(selectedDate);
		if (
			selectedTime === FLEXIBLE_START_TIME ||
			getFlexiTours(tourMap)?.size > 1
		) {
			const flexiTours = getFlexiTours(tourMap);
			const tourIdsWithFlexibleTime = flexiTours
				? takeOutKeys(flexiTours)
				: [];
			datedInventory
				.filter(
					x =>
						tourIdsWithFlexibleTime.indexOf(
							String(x.getIn([0, 'tourId'])),
						) !== -1,
				)
				.forEach(inv => {
					const variantId = String(inv.getIn([0, 'tourId']));
					const tour = tourMap.getIn([variantId, 0]);
					const { tags, id: tourId } = tour;
					if (
						!tags.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES) &&
						cancellationInsuranceTours.indexOf(
							`${String(tourId)}`,
						) === -1
					) {
						availableVariants.push({
							id: variantId,
							isAvailable: true,
						});
					}
				});
		} else {
			const filteredInventoryByTime = inventoryMapByDateTime.hasIn([
				selectedDate,
				selectedTime,
			])
				? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
				: new List();
			if (filteredInventoryByTime) {
				filteredInventoryByTime.forEach(inv => {
					const variantId = String(inv.get('tourId'));
					const tour = tourMap.getIn([variantId, 0]);
					const { tags, id: tourId } = tour;
					if (
						!tags.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES) &&
						cancellationInsuranceTours.indexOf(
							`${String(tourId)}`,
						) === -1
					) {
						availableVariants.push({
							id: variantId,
							isAvailable: true,
						});
					}
				});
			}
		}
		const availableVariantKeys = availableVariants.map(
			variant => variant.id,
		);
		const unavailableVariantKeys = allKeys
			.filter(x => !availableVariantKeys.includes(x))
			.sort((a, b) => Number(a.id) - Number(b.id));

		unavailableVariants = unavailableVariantKeys
			.map(id => {
				const variantId = String(id);
				return {
					id: variantId,
					isAvailable: false,
				};
			})
			.sort(
				(a, b) => Number(b.isNextAvailable) - Number(a.isNextAvailable),
			);
	} else {
		return null;
	}
	return availableVariants.concat(unavailableVariants);
};
