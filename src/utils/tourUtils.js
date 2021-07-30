import { List } from 'immutable';
import {
	FLEXIBLE_START_TIME,
	FREE_AG_TAG_PREFIX,
	INFORMATION_BANNER_TYPE,
	INVENTORY_TYPE,
	PRODUCT_TAG_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { takeOutKeys } from 'Utils/gen';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getFlexiTours } from 'Utils/bookingFlowUtils';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { getCancellationDayAndTime, getDurationInHours } from './dateUtils';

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

export const getVariantList = (pricing, selectedDate, selectedTime) => {
	// Todo: Fix this. This function can be simplified now since we no longer need to sort these.
	const { inventoryMap, inventoryMapByDateTime, tourMap } = pricing;
	const allTourKeys = tourMap ? takeOutKeys(tourMap) : [];
	const availableVariants = [];
	let unavailableVariants = [];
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
					const tourId = String(inv.getIn([0, 'tourId']));
					const tour = tourMap.getIn([String(tourId), 0]);
					const { tags } = tour;
					if (!tags?.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES)) {
						availableVariants.push({
							id: tourId,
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
					const { tags } = tour;
					if (!tags?.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES)) {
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
		const unavailableVariantKeys = allTourKeys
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

export const getPrefixedTourName = tour => {
	if (!tour) return '';

	const { name, parentProductName } = tour;

	return parentProductName ? `${parentProductName}: ${name}` : name;
};

export const shouldShowFreeAudioguide = ({ tourId, productAllTags, hsid }) => {
	const hasMatchingFreeAGTag = productAllTags?.includes(
		FREE_AG_TAG_PREFIX + tourId,
	);
	return (
		hasMatchingFreeAGTag &&
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.AUDIO_GUIDE_EXPERIMENT,
			hsid,
			false,
		) === 'SHOW'
	);
};

export const getCancellationPolicy = ({
	selectedTourCancellationPolicy,
	selectedDate,
	selectedTime,
	type = INFORMATION_BANNER_TYPE.CANCELLATION_INFO,
}) => {
	if (
		!selectedTourCancellationPolicy &&
		type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO
	) {
		return null;
	}
	let durationInHours;
	if (selectedTourCancellationPolicy) {
		const { cancellableUpTo, cancellable } = selectedTourCancellationPolicy;
		if (
			!cancellable &&
			type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO
		) {
			return null;
		}
		durationInHours =
			cancellableUpTo !== null
				? getDurationInHours(cancellableUpTo)
				: undefined;
	}
	let cancellationTypeContent = null;
	if (durationInHours !== undefined) {
		let cancellationDateTime = getCancellationDayAndTime({
			selectedDate,
			selectedTime,
			durationInHours,
		});
		if (!cancellationDateTime) {
			return null;
		} else {
			const { date, time, year, month } = cancellationDateTime;
			cancellationTypeContent =
				durationInHours === 0
					? strings.FREE_CANCELLATION_BANNER.CANCELLATION_ANYTIME
					: strings.formatString(
							strings.FREE_CANCELLATION_BANNER
								.CANCELLATION_UNTIL_X_DATE_Y_TIME,
							time,
							date,
							month,
							year,
					  );
		}
		return cancellationTypeContent;
	}
};
