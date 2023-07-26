import { isSingleTourProduct } from 'Utils/bookingFlowUtils';
import { getCalendarInventories } from 'Utils/stateUtils';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	NORMAL_BOOKING_FLOW,
} from 'Constants/constants';

export const getPriceTagFromCalendarInv = (inventory: any, currency: any) => {
	if (!inventory) return null;

	const { listingPrice: price, originalPrice } = inventory;
	const discount = originalPrice > price ? originalPrice - price : 0;
	const discountInPercent = discount ? (discount / originalPrice) * 100 : 0;
	return {
		price,
		originalPrice,
		discount,
		discountInPercent,
		currency,
	};
};

export const getAnalyticsFlowTypeFromCalendarInv = (inventoryData: any) => {
	if (!inventoryData) return;
	let { inventoryStructure, flowType } = inventoryData;
	flowType = String(flowType).toLowerCase();

	switch (flowType) {
		case BOOKING_FLOW_TYPE.COMBO:
			return ANALYTICS_FLOW_TYPE.COMBO;
		case BOOKING_FLOW_TYPE.SEATMAP:
			return ANALYTICS_FLOW_TYPE.HIFI_SEATMAP;
		case BOOKING_FLOW_TYPE.SVG:
			return ANALYTICS_FLOW_TYPE.LOFI_SEATMAP;
		default:
			return !isSingleTourProduct(inventoryStructure)
				? ANALYTICS_FLOW_TYPE.MULTI_TOUR
				: ANALYTICS_FLOW_TYPE.SINGLE_TOUR;
	}
};

export const getFlowTypeFromCalInv = (inventoryData: any) => {
	const { flowType } = inventoryData;
	if (flowType === NORMAL_BOOKING_FLOW) return '';
	return String(flowType).toLowerCase();
};

// @ts-expect-error TS(7031): Binding element 'state' implicitly has an 'any' ty... Remove this comment to see the full error message
export const isCalendarDataAvailable = ({ state, id, tourIds = [] }) => {
	let isAvailable = true;
	if (tourIds.length > 1) {
		tourIds.forEach(tourId => {
			const invData = getCalendarInventories(state, id, tourId);
			if (!invData) {
				isAvailable = false;
			}
		});
	} else {
		const invData = getCalendarInventories(state, id);
		if (!invData) {
			isAvailable = false;
		}
	}
	return isAvailable;
};

export const getCalendarFetchStatus = ({
	state,
	tourId,
	id,
}: {
	tourId?: number;
	id: number;
	state: any;
}) => {
	if (tourId && id) {
		return state?.calendarInvsStore?.isFetching[id]?.[tourId];
	}

	return state?.calendarInvsStore?.isFetching[id];
};

export const getParallelCalendarFetchStatus = ({
	state,
	tourId,
	id,
}: {
	tourId?: number;
	id: number;
	state: any;
}) => {
	if (tourId && id) {
		return Boolean(state?.calendarInvsStore?.isFetching[id]?.[tourId]);
	}

	/**
	 * Even if one key in the isFetching?.[id] is true we return true
	 * { id: false } | { id: { tid: false} } both of them give varied results causing issue for combo fetching states
	 */
	return typeof state?.calendarInvsStore?.isFetching[id] === 'object'
		? Object.values(state?.calendarInvsStore?.isFetching[id]).some(
				value => value === true,
		  )
		: Boolean(state?.calendarInvsStore?.isFetching[id]);
};

export const checkIsTIDCalendarInventoryAvailable = (
	inventoryMap: any,
	inventoryStructure: string,
) =>
	Boolean(
		Object.keys(inventoryMap ?? {})?.length !== 0 ||
			inventoryStructure !== 'Unavailable',
	);
