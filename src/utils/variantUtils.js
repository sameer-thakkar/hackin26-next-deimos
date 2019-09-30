import { INVENTORY_TYPE } from 'Constants/constants';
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
