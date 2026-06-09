import { useCallback, useLayoutEffect, useMemo } from 'react';
import { useRouter } from 'next/router';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePreviousProps from 'Hooks/usePreviousProps';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	checkNonFilterToursExist,
	getAdditionalProperty,
	getFilterVsTourIdMapping,
	hasSingleTimeSlot,
	isSingleDateProduct,
} from 'Utils/bookingFlowUtils';
import {
	hasMultipleAvailableVariants,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import {
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';

import type { onTourSelectProps } from './inteface';

interface TUseFiltersData {
	isDesktop: boolean;
	priorityFilterType: string;
	selectByDefault?: boolean;
	id: string;
	onTourClick?: (filter: string | null, userTriggered?: boolean) => void;
	clearBookingObjectOnLangChange?: boolean;
	onDefaultTourNotAvailable?: () => void;
	shouldAutoSelect?: boolean;
}

export const useFiltersData = ({
	id,
	isDesktop,
	priorityFilterType,
	selectByDefault,
	onTourClick,
	clearBookingObjectOnLangChange,
	onDefaultTourNotAvailable,
	shouldAutoSelect,
}: TUseFiltersData) => {
	const dispatch = useAppDispatch();
	const router = useRouter();
	const { lang } = router.query;

	const {
		selectedTourId,
		selectedVariantId,
		product,
		currentBrowsingLanguageCode,
		pricing,
		booking: {
			selectedTime,
			selectedDate,
			filterValue: bookingFilterValue,
		},
	} = useAppSelector(state => ({
		selectedTourId: getSelectedTourId(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		booking: getBooking(state, id),
		product: getProduct(state, id),
		currentBrowsingLanguageCode: getCurrentLanguageCode(state),
		pricing: getPricing(state, id),
	}));

	const prevSelectedDate = usePreviousProps(selectedDate);
	const prevFilterValue = usePreviousProps(bookingFilterValue);

	const filterVsTourIdMapping = getFilterVsTourIdMapping({
		pricing,
		filterType: priorityFilterType,
	});

	const { sortedVariantList } = useVariantOrdering({
		tgid: id,
		selectedFilter: currentBrowsingLanguageCode,
		filterAdditionalProperty: priorityFilterType,
	});

	const sortedFiltersList = useMemo(() => {
		const hashMap: Record<string, number> = {};
		const uniqueFilters = sortedVariantList
			.map(variant => {
				const tourFilters: string[] = getAdditionalProperty(
					variant.tour,
					priorityFilterType,
				);
				if (
					variant.hasDuplicateProperty ||
					!tourFilters ||
					tourFilters?.length === 0
				)
					return null;
				return { ...variant, tourFilters };
			})
			.filter(variant => Boolean(variant));
		uniqueFilters.forEach(variant => {
			variant.tourFilters.forEach((filter: string) => {
				if (hashMap[filter]) hashMap[filter] = hashMap[filter] + 1;
				else hashMap[filter] = 1;
			});
		});
		const finalFilters = uniqueFilters.map(variant => {
			variant.tour.additionalProperties =
				variant.tour.additionalProperties.sort(
					(filterA: any, filterB: any) =>
						hashMap[filterA.value] - hashMap[filterB.value],
				);
			return variant;
		});
		return finalFilters;
	}, [sortedVariantList]);

	const onTourSelect = useCallback(
		({
			tourId,
			variantId,
			scheduleInventory,
			isSelected,
			defaultSelection,
			isNextAvailable,
			userTriggered,
			filter,
		}: onTourSelectProps) => {
			onTourClick?.(filter, userTriggered);

			if (isSelected) return;
			const { startTime, startDate } = scheduleInventory || {};
			const { inventoryMap } = pricing;
			const isSingleTimeSlot = hasSingleTimeSlot(
				inventoryMap,
				startDate,
				tourId,
			);

			const isSingleFilterVariant =
				filterVsTourIdMapping[filter].length === 1 &&
				!checkNonFilterToursExist({
					pricing,
					filterType: priorityFilterType,
				});

			trackEvent({
				eventName: 'Variant Filter Applied',
				[ANALYTICS_PROPERTIES.FILTER_NAME]: priorityFilterType,
				[ANALYTICS_PROPERTIES.FILTER_VALUE]: filter,
				[ANALYTICS_PROPERTIES.NO_OF_TOURS]:
					filterVsTourIdMapping[filter].length,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isNextAvailable
					? 'Availability CTA'
					: 'Default',
			});

			if (isSingleFilterVariant && isGuidedTourFlow(product)) {
				dispatch(
					setBookingTourId({
						id,
						tourId: tourId ? parseInt(tourId, 10) : null,
						defaultSelection,
					}),
				);
				dispatch(
					setBookingVariantId({
						id,
						variantId: variantId ? Number(variantId) : null,
						defaultSelection,
					}),
				);
				if (
					!isSingleDateProduct(inventoryMap) &&
					!isSingleTimeSlot &&
					!defaultSelection &&
					hasMultipleAvailableVariants(product)
				) {
					dispatch(setBookingTime({ id, time: null }));
					if (!isDesktop && !isNextAvailable) {
						bookingFlowPush({
							id,
							lang: lang as string,
							stage: BOOKING_FLOW_STAGE.SELECT,
							subStage: BOOKING_FLOW_SUBSTAGE.TIME,
							date: selectedDate,
							shallow: true,
						});
					}
				} else if (isSingleTimeSlot) {
					dispatch(
						setBookingSlot({
							id,
							pricing,
							tourId: tourId ? parseInt(tourId, 10) : null,
							time: startTime,
						}),
					);
				}
			} else if (
				clearBookingObjectOnLangChange &&
				(prevFilterValue !== bookingFilterValue ||
					bookingFilterValue !== filter)
			) {
				if (isSingleTimeSlot && isGuidedTourFlow(product)) {
					dispatch(setBookingTime({ id, time: startTime }));
				} else if (!defaultSelection)
					dispatch(setBookingTime({ id, time: null }));
				dispatch(
					setBookingTourId({
						id,
						tourId: null,
						defaultSelection,
					}),
				);
				dispatch(
					setBookingVariantId({
						id,
						variantId: null,
						defaultSelection,
					}),
				);
			}
		},
		[
			bookingFilterValue,
			clearBookingObjectOnLangChange,
			dispatch,
			filterVsTourIdMapping,
			id,
			onTourClick,
			prevFilterValue,
			pricing,
			priorityFilterType,
			product,
		],
	);

	useLayoutEffect(() => {
		// Only proceed if we have filter mappings
		if (!Object.keys(filterVsTourIdMapping)?.length || !shouldAutoSelect)
			return;

		// computation of the default filter
		let selectedTourFilter;

		if (bookingFilterValue) {
			selectedTourFilter = bookingFilterValue;
		} else if (
			isGuidedTourFlow(product) &&
			bookingFilterValue !== null &&
			Object.keys(filterVsTourIdMapping).includes(
				currentBrowsingLanguageCode.toUpperCase(),
			)
		) {
			selectedTourFilter = currentBrowsingLanguageCode.toUpperCase();
		} else if (
			bookingFilterValue !== null &&
			Object.keys(filterVsTourIdMapping).includes(
				currentBrowsingLanguageCode.toUpperCase(),
			)
		) {
			selectedTourFilter = Object.keys(filterVsTourIdMapping)[0];
		} else if (
			bookingFilterValue === undefined &&
			sortedFiltersList[0].isAvailable
		) {
			selectedTourFilter = sortedFiltersList[0].tourFilters[0];
		}

		if (
			Object.keys(filterVsTourIdMapping).length === 1 &&
			!selectedTourFilter
		) {
			selectedTourFilter = Object.keys(filterVsTourIdMapping)[0];
		}

		if (!sortedFiltersList || !selectedTourFilter) return;

		// Calculating the filtered tour list with the default additional property
		const filteredVariantList = sortedVariantList.filter((tour: any) =>
			getAdditionalProperty(tour.tour, priorityFilterType).includes(
				selectedTourFilter,
			),
		);

		if (!filteredVariantList || filteredVariantList.length === 0) return;

		// Extracting properties of the selected / first available tour of the property type
		const selectedVariant = filteredVariantList.find(
			variant => variant.tourId == selectedTourId,
		);

		const {
			tourId,
			variantId,
			scheduleInventory,
			inventory,
			isAvailable,
			tour: tourObj,
		} = selectedTourId && selectedVariant
			? selectedVariant ?? {}
			: filteredVariantList[0];

		if (selectedTourId && selectedVariantId && !selectedVariant) return;

		if (
			prevSelectedDate !== selectedDate &&
			Object.keys(filterVsTourIdMapping)?.length !== 1 &&
			!isDesktop
		) {
			const selectedTourFilters: string[] =
				getAdditionalProperty(tourObj, priorityFilterType) ?? [];
			if (selectedTourFilters.includes(bookingFilterValue)) return;
			onTourClick?.(null);
			return;
		}

		// Caclulating inventory of above tour
		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[tourId ?? '']?.[selectedDate ?? ''];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const isSingleFilterVariant =
			filterVsTourIdMapping[selectedTourFilter].length === 1 &&
			!checkNonFilterToursExist({
				pricing,
				filterType: priorityFilterType,
			});

		if (
			selectedTourFilter !== bookingFilterValue &&
			(selectByDefault || sortedVariantList.length === 1)
		) {
			if (isAvailable && selectByDefault)
				onTourSelect({
					tourId,
					variantId,
					scheduleInventory,
					defaultSelection: true,
					tourObj,
					filter: selectedTourFilter,
				});
			else {
				onTourClick?.(null);
				onDefaultTourNotAvailable?.();
			}
		} else if (selectedTourFilter && !isAvailable && scheduleInventory) {
			onTourClick?.(null);
		} else if (selectedTourFilter && isAvailable && selectByDefault) {
			if (
				isSingleTime &&
				selectedTourId &&
				selectedVariantId &&
				!selectedTime &&
				(scheduleInventory || inventory)
			)
				dispatch(
					setBookingTime({
						id,
						time:
							scheduleInventory?.startTime ||
							inventory?.startTime,
					}),
				);

			if (
				isSingleFilterVariant &&
				!selectedTourId &&
				isGuidedTourFlow(product)
			)
				dispatch(setBookingTourId({ id, tourId }));
			if (
				isSingleFilterVariant &&
				!selectedVariantId &&
				isGuidedTourFlow(product)
			)
				dispatch(setBookingVariantId({ id, variantId }));
		}
	}, [sortedVariantList, filterVsTourIdMapping, selectedTime]);

	return { sortedVariantList, sortedFiltersList, onTourSelect };
};
