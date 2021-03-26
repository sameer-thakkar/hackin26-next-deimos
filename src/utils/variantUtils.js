import {
	CANCELLATION_INSURANCE_TOUR_TAG_PREFIX,
	INVENTORY_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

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
	const cancellationInsuranceMap =  cancellationInsuranceIdsMap && cancellationInsuranceIdsMap.length > 0
		? cancellationInsuranceIdsMap.find(
				({ originalTourId, cancellationInsuranceTourId }) =>
					String(originalTourId) === String(selectedTourId) ||
					String(cancellationInsuranceTourId) ===
						String(selectedTourId),
		  )
		: {};
	return cancellationInsuranceMap ? cancellationInsuranceMap : {}
};

export const getCancellationInsuranceTours = tourMap =>
	getAllCancellationInsuranceIdsMap(tourMap).map(
		({ cancellationInsuranceTourId }) => cancellationInsuranceTourId,
	);
