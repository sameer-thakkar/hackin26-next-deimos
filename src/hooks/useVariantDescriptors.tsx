import { useMemo } from 'react';
import dayjs from 'dayjs';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import {
	countNoOfDaysFromToday,
	formatDuration,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import { getTour } from 'Utils/pricingUtils';
import { isNumber } from 'Utils/validationUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	BOOKING_FLOW_TYPE,
	INVENTORY_TYPE,
	SUB_CATEGORY,
} from 'Constants/constants';

export type TServicePoint = {
	pickupEnabled: boolean;
	type: string;
	coordinates: {
		latitude: number;
		longitude: number;
	} | null;
	googleMapLink: string;
	addressDetails: {
		addressLine1: string | null;
		addressLine2: string | null;
		city: string | null;
		country: string | null;
		zip: string | null;
		landmark: string | null;
	};
	vendorId: number;
};

const hideDurationDescriptorFlowTypes = [
	BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF,
	BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER,
	BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER,
	BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT,
	BOOKING_FLOW_TYPE.SEATMAP,
	BOOKING_FLOW_TYPE.RESERVATION,
	BOOKING_FLOW_TYPE.SVG,
	BOOKING_FLOW_TYPE.EXTERNAL_SEATMAP,
];
const hideMeetingPointDescriptorFlowTypes = [
	BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF,
	BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER,
	BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER,
	BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT,
	BOOKING_FLOW_TYPE.SEATMAP,
	BOOKING_FLOW_TYPE.RESERVATION,
	BOOKING_FLOW_TYPE.SVG,
	BOOKING_FLOW_TYPE.EXTERNAL_SEATMAP,
];
const hideDurationDescriptorSubCategory = [
	SUB_CATEGORY.PASSES,
	SUB_CATEGORY.SIM_WIFI,
];
export const useVariantDescriptors = ({
	tourId,
	time,
}: {
	tourId?: string | number | null;
	time?: string;
}) => {
	const intl = useIntlAdapter();
	const { pricing, selectedDate, lang = 'en', product } = useBookingState();
	const showDurationDescriptor = useMemo(() => {
		return (
			!hideDurationDescriptorFlowTypes.includes(product?.flowType) &&
			!hideDurationDescriptorSubCategory.some(cat =>
				product?.primarySubCategory?.name
					?.toLowerCase()
					.includes(cat.toLowerCase()),
			)
		);
	}, [product?.flowType, product?.primarySubCategory?.name]);

	const showMeetingPointDescriptor =
		!hideMeetingPointDescriptorFlowTypes.includes(product?.flowType);

	const tourIdNumber = Number(tourId);
	const isEmptyStringTourId =
		typeof tourId === 'string' && tourId.trim().length === 0;
	const isValidTourId =
		!(tourId === null || tourId === undefined || isEmptyStringTourId) &&
		Number.isFinite(tourIdNumber) &&
		tourIdNumber > 0;

	const tour = isValidTourId ? getTour(pricing, tourIdNumber) : undefined;

	const { inventory: selectedDateInventory, uniqueVendorIds } =
		useMemo(() => {
			if (!isValidTourId)
				return { inventory: [], uniqueVendorIds: new Set<number>() };
			const inventoryByDate =
				pricing?.inventoryMapByTourDate?.[tourIdNumber]?.[selectedDate];
			if (!inventoryByDate)
				return { inventory: [], uniqueVendorIds: new Set<number>() };
			const inventory = time
				? inventoryByDate.filter((item: any) => item.startTime === time)
				: inventoryByDate;
			const uniqueVendorIds = new Set<number>();
			inventory.forEach((item: any) => {
				uniqueVendorIds.add(item.vendorId);
			});
			return { inventory, uniqueVendorIds };
		}, [pricing, selectedDate, tourIdNumber, isValidTourId, time]);

	const vendorRules = useMemo(() => {
		if (!selectedDateInventory || !tour) return null;
		let allVendorToursCancellable: boolean = true,
			anyVendorTourCancellable: boolean = false,
			cancellableUpToMax: number = 0,
			cancellableUpToMin: number = Infinity,
			anyVendorBnplEligible: boolean = false;
		uniqueVendorIds.forEach((vendorId: number) => {
			const vendorRule = tour.vendorRules?.[vendorId];
			if (vendorRule) {
				allVendorToursCancellable =
					allVendorToursCancellable && vendorRule.cancellable;
				anyVendorTourCancellable =
					anyVendorTourCancellable || vendorRule.cancellable;
				cancellableUpToMax = isNumber(vendorRule.cancellableUptoMinutes)
					? Math.max(
							cancellableUpToMax,
							vendorRule.cancellableUptoMinutes,
					  )
					: cancellableUpToMax;
				cancellableUpToMin = isNumber(vendorRule.cancellableUptoMinutes)
					? Math.min(
							cancellableUpToMin,
							vendorRule.cancellableUptoMinutes,
					  )
					: cancellableUpToMin;
				anyVendorBnplEligible =
					anyVendorBnplEligible || vendorRule.bnplEligible;
			} else {
				allVendorToursCancellable = false;
			}
		});
		const cancellableUpToMinDate = dayjs(selectedDate)
			.subtract(cancellableUpToMax, 'minute')
			.format('YYYY-MM-DD');
		const cancellableUpToMaxDate = dayjs(selectedDate)
			.subtract(cancellableUpToMin, 'minute')
			.format('YYYY-MM-DD');
		const today = dayjs().format('YYYY-MM-DD');
		const isPastCutoffMinDate = dayjs(today, 'YYYY-MM-DD').isAfter(
			dayjs(cancellableUpToMinDate, 'YYYY-MM-DD'),
			'day',
		);
		const isPastCutoffMaxDate = dayjs(today, 'YYYY-MM-DD').isAfter(
			dayjs(cancellableUpToMaxDate, 'YYYY-MM-DD'),
			'day',
		);
		const resolvedCancellableForAllVendorTours =
			allVendorToursCancellable && !isPastCutoffMinDate;
		const resolvedCancellableForAnyVendorTour =
			anyVendorTourCancellable && !isPastCutoffMaxDate;
		return {
			cancellable: resolvedCancellableForAllVendorTours,
			cancellableForAnyVendorTour: resolvedCancellableForAnyVendorTour,
			cancellableUpToMinDate,
			cancellableUpToMax,
			cancellableUpToMin,
			bnplEligible: anyVendorBnplEligible,
		};
	}, [selectedDateInventory, uniqueVendorIds, tour, selectedDate]);

	const { durationDescriptorString, durationValue, inventoryType } =
		useMemo(() => {
			if (!selectedDateInventory || !tour) return {};
			const inventoryType = tour?.inventoryType;
			const inventoryDurations: {
				startTime: string;
				endTime: string;
				duration: number;
			}[] = selectedDateInventory
				.map(
					({
						startTime,
						endTime,
					}: {
						startTime: string;
						endTime: string;
					}) => {
						// If startTime is greater than endTime, endTime is on the next day
						let end = dayjs(endTime, 'HH:mm:ss');
						let start = dayjs(startTime, 'HH:mm:ss');
						if (start.isAfter(end)) {
							end = end.add(1, 'day');
						}
						const duration = end.diff(start, 'milliseconds');
						if (!startTime || !endTime || !duration) return null;
						return {
							startTime,
							endTime,
							duration,
						};
					},
				)
				.filter(Boolean);

			if (
				inventoryType ===
				INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
			) {
				const minStartTime = dayjs(
					Math.min(
						...inventoryDurations.map(item =>
							dayjs(item.startTime, 'HH:mm:ss').valueOf(),
						),
					),
				).format('HH:mm');
				const maxEndTime = dayjs(
					Math.max(
						...inventoryDurations.map(item =>
							dayjs(item.endTime, 'HH:mm:ss').valueOf(),
						),
					),
				).format('HH:mm');
				const durationValue = `${getHumanReadableTime(
					minStartTime,
					lang,
				)} - ${getHumanReadableTime(maxEndTime, lang)}`;
				return {
					durationDescriptorString: `${intl.t(
						'NEW_SELECT_PAGE.VISIT_ANYTIME',
					)}: ${durationValue}`,
					durationValue,
					inventoryType,
				};
			} else if (
				inventoryType ===
					INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
				inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION
			) {
				const durations = inventoryDurations
					.map(item => item.duration)
					.filter(duration => duration > 0);
				const minDuration = Math.min(...durations);
				const maxDuration = Math.max(...durations);
				if (minDuration === maxDuration) {
					const durationValue = formatDuration(minDuration, intl);
					return {
						durationDescriptorString: `${intl.t(
							'DURATION',
						)}: ${durationValue}`,
						durationValue,
						inventoryType,
					};
				} else {
					const durationValue = `${formatDuration(
						minDuration,
						intl,
					)} - ${formatDuration(maxDuration, intl)}`;
					return {
						durationDescriptorString: `${intl.t(
							'DURATION',
						)}: ${durationValue}`,
						durationValue,
						inventoryType,
					};
				}
			} else if (
				inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
			) {
				const maxEndTime = dayjs(
					Math.max(
						...inventoryDurations.map(item =>
							dayjs(item.endTime, 'HH:mm:ss').valueOf(),
						),
					),
				).format('HH:mm');
				const durationValue = getHumanReadableTime(maxEndTime, lang);
				return {
					durationDescriptorString: `${intl.t(
						'VOUCHER.GRID.CLOSING_TIME',
					)}: ${durationValue}`,
					durationValue,
					inventoryType,
				};
			}
			return {};
		}, [selectedDateInventory, lang, tour, intl]);

	const {
		servicePoints,
		isPickupEnabled,
	}: { servicePoints: TServicePoint[] | null; isPickupEnabled: boolean } =
		useMemo(() => {
			if (
				!tour?.vendorServicePointInfo ||
				Object.keys(tour?.vendorServicePointInfo).length === 0
			)
				return { servicePoints: null, isPickupEnabled: false };

			const seenKeys = new Set<string>();
			const servicePoints: any[] = [];
			let isPickupEnabled = false;

			Object.entries(tour.vendorServicePointInfo).forEach(
				([vendorIdStr, vendorInfo]: [string, any]) => {
					const vendorIdNum = Number(vendorIdStr);
					if (!uniqueVendorIds.has(vendorIdNum)) return;
					// Taking the first service point for now
					const vendorServicePoint = vendorInfo?.servicePoints?.[0];
					if (vendorServicePoint) {
						const point = vendorServicePoint;
						const key = point?.googleMapLink;
						if (key && !seenKeys.has(key)) {
							seenKeys.add(key);
							servicePoints.push({
								...point,
								vendorId: vendorIdNum,
								pickupEnabled: vendorInfo?.pickupEnabled,
							});
						}
					}
					isPickupEnabled =
						vendorInfo?.pickupEnabled || isPickupEnabled;
				},
			);

			return { servicePoints, isPickupEnabled } as {
				servicePoints: TServicePoint[] | null;
				isPickupEnabled: boolean;
			};
		}, [uniqueVendorIds, tour]);

	const showRnplDescriptor = useMemo(() => {
		const leadTime = Number(product?.bnpl?.minLeadTimeHours ?? 0) / 24;
		const isExperienceEligibleForPayLater = Boolean(
			product?.bnpl?.eligible && leadTime,
		);
		const differenceBetweenSelectedAndCurrentDate =
			countNoOfDaysFromToday(selectedDate);
		const isLeadTimeConditionMet =
			differenceBetweenSelectedAndCurrentDate >= leadTime;
		if (
			!isExperienceEligibleForPayLater ||
			!isLeadTimeConditionMet ||
			!vendorRules?.cancellableForAnyVendorTour ||
			!vendorRules?.bnplEligible
		)
			return false;
		return true;
	}, [
		product,
		selectedDate,
		vendorRules?.cancellableForAnyVendorTour,
		vendorRules?.bnplEligible,
	]);

	const trackingProperties = useMemo(() => {
		if (!tourId) return {};
		return {
			'Is Cancellable': vendorRules?.cancellable,
			'Cancellable Up To': (vendorRules?.cancellableUpToMax || 0) / 60,
			'Inventory Type': inventoryType,
			'Is BNPL': showRnplDescriptor,
			'Has Meeting Point': servicePoints && servicePoints.length > 0,
			'Is Fixed Meeting Point':
				servicePoints && servicePoints.length === 1,
			'Tour ID': tourIdNumber,
			'Is Pickup Enabled': isPickupEnabled,
		};
	}, [
		tourId,
		vendorRules,
		inventoryType,
		showRnplDescriptor,
		servicePoints,
		tourIdNumber,
		isPickupEnabled,
	]);

	return {
		durationDescriptor: durationDescriptorString,
		durationValue,
		inventoryType,
		servicePoints,
		isPickupEnabled,
		...vendorRules,
		showRnplDescriptor,
		trackingProperties,
		showDurationDescriptor,
		showMeetingPointDescriptor,
	};
};
