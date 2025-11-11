import type { Pricing } from 'src/types/pricing';

import type { String } from '@headout/pixie/types';

import type { TrackDateChangeFuncArgs } from 'Containers/common/horizontalDateList';
import type { TrackTimeChangeFuncProps } from 'Containers/mobile/timeList';

import { trackEvent } from 'Utils/analytics';
import { getPriceTag } from 'Utils/pricingUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

interface TrackDateChangeFuncProps extends TrackDateChangeFuncArgs {
	originalPrice: string;
	originalCurrency: string;
}

interface TrackTimeChangeProps extends TrackTimeChangeFuncProps {
	originalPrice: string;
	originalCurrency: string;
}

interface TrackConfirmRescheduleProps {
	pricing: Pricing;
	scopedTime: string;
	originalDate: string;
	originalTime: string;
	date: string;
	selectedDate?: string;
	selectedTourId?: string;
	originalPrice?: number;
	originalCurrency?: string;
}

export const findTourEntry = (
	comboSelections: Record<String, any>,
	bookingId: string | number,
) =>
	Object.entries(comboSelections)?.find(
		([_tourId, selections]) =>
			Number((selections as any).bookingId) === Number(bookingId),
	) ?? [];

export const trackDateChange = ({
	date,
	isDefaultDate,
	price,
	currency,
	originalPrice,
	originalCurrency,
	placement,
}: TrackDateChangeFuncProps) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.EXPERIENCE_DATE_SELECTED,
		[ANALYTICS_PROPERTIES.PLACEMENT]: placement ?? 'Dates Widget',
		[ANALYTICS_PROPERTIES.EXPERIENCE_DATE]: date,
		[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isDefaultDate
			? 'Automatic'
			: 'User',
		'New Price': price,
		'New Currency': currency,
		'Original Price': originalPrice,
		'Original Currency': originalCurrency,
	});
};

export const trackTimeChange = ({
	time,
	originalPrice,
	originalCurrency,
	price,
	currency,
	triggeredBy,
	tourId,
}: TrackTimeChangeProps) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.EXPERIENCE_TIME_SELECTED,
		[ANALYTICS_PROPERTIES.EXPERIENCE_TIME]: time,
		'Original Price': originalPrice,
		'Original Currency': originalCurrency,
		'New Price': price,
		'New Currency': currency,
		[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
		'Tour ID': tourId,
	});
};

export const trackConfirmReschedule = ({
	pricing,
	scopedTime,
	originalDate,
	originalTime,
	date,
	selectedDate = '',
	selectedTourId = '',
	originalPrice,
	originalCurrency,
}: TrackConfirmRescheduleProps) => {
	const timeSlots =
		pricing?.inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
	const timeSlot = timeSlots?.find(
		(slot: any) => slot.startTime === scopedTime,
	);
	const priceTag = getPriceTag(timeSlot, pricing?.currency);
	trackEvent({
		eventName: ANALYTICS_EVENTS.RESCHEDULE_PAGE.CONFIRM_RESCHEDULE,
		'Experience Time': scopedTime,
		'Original Date': originalDate,
		'Original Time': originalTime,
		Date: date,
		'Original Price': originalPrice,
		'Original Currency': originalCurrency,
		'New Price': priceTag?.price,
		'New Currency': pricing?.currency?.code,
	});
};
