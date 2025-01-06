import { useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import usePreviousProps from 'Hooks/usePreviousProps';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import {
	checkNonFilterToursExist,
	getAdditionalProperty,
	getFilterVsTourIdMapping,
} from 'Utils/bookingFlowUtils';
import { isGuidedTourFlow } from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

interface TUseOnDwebDateChangeProps {
	isDesktop: boolean;
	filterValue: string;
	product: any;
	currentBrowsingLanguageCode: string;
	priorityFilterType: string;
	filterSelected: string;
	pricing: any;
	selectByDefault: boolean;
	id: string;
	onTourClick?: (filter: string | null, userTriggered?: boolean) => void;
}

export const useOnDwebDateChange = ({
	isDesktop,
	filterValue,
	product,
	currentBrowsingLanguageCode,
	filterSelected,
	priorityFilterType,
	pricing,
	selectByDefault,
	id,
	onTourClick,
}: TUseOnDwebDateChangeProps) => {
	const dispatch = useDispatch();

	const { selectedTourId, selectedVariantId, selectedTime, selectedDate } =
		useSelector(state => ({
			selectedTourId: getSelectedTourId(state, id),
			selectedVariantId: getSelectedVariantId(state, id),
			selectedTime: getBooking(state, id).selectedTime,
			selectedDate: getBooking(state, id).selectedDate,
		}));

	const prevSelectedDate = usePreviousProps(selectedDate);

	const prevInventoryLength = usePreviousProps(
		pricing ? Object.keys(pricing?.inventoryMap).length : 0,
	);

	const filterVsTourIdMapping = getFilterVsTourIdMapping({
		pricing,
		filterType: priorityFilterType,
	});

	const { sortedVariantList } = useVariantOrdering({
		tgid: id,
		selectedFilter: getCurrentLanguageCode(id),
		filterAdditionalProperty: priorityFilterType,
	});

	useLayoutEffect(() => {
		const inventoryMapLength = Object.keys(pricing?.inventoryMap).length;
		if (
			!isDesktop ||
			!selectedDate ||
			(prevSelectedDate === selectedDate &&
				inventoryMapLength === prevInventoryLength)
		)
			return;

		// Only proceed if we have filter mappings
		if (!Object.keys(filterVsTourIdMapping)?.length) return;

		// Get the default filter
		let selectedTourFilter = filterValue;
		if (
			!selectedTourFilter &&
			isGuidedTourFlow(product) &&
			Object.keys(filterVsTourIdMapping).includes(
				currentBrowsingLanguageCode.toUpperCase(),
			)
		) {
			selectedTourFilter = currentBrowsingLanguageCode.toUpperCase();
		} else if (
			!selectedTourFilter &&
			Object.keys(filterVsTourIdMapping).includes(
				currentBrowsingLanguageCode.toUpperCase(),
			)
		) {
			selectedTourFilter = Object.keys(filterVsTourIdMapping)[0];
		}

		if (
			Object.keys(filterVsTourIdMapping).length === 1 &&
			!selectedTourFilter
		) {
			selectedTourFilter = Object.keys(filterVsTourIdMapping)[0];
		}

		const defaultFilter = selectedTourFilter || filterSelected;

		// Find available variants for the selected filter
		const filteredVariantList = sortedVariantList.filter((tour: any) =>
			getAdditionalProperty(tour.tour, priorityFilterType).includes(
				defaultFilter,
			),
		);

		if (!filteredVariantList?.length) return;

		// Get selected or first available variant
		const selectedVariant = filteredVariantList.find(
			variant => variant.tourId == selectedTourId,
		);

		const { tourId, variantId, scheduleInventory, isAvailable } =
			selectedTourId && selectedVariant
				? selectedVariant
				: filteredVariantList[0];

		// Check inventory and time slots
		const inventoryTimeSlots =
			pricing.inventoryMapByTourDate?.[tourId ?? '']?.[
				selectedDate ?? ''
			];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const isSingleFilterVariant =
			filterVsTourIdMapping[defaultFilter].length === 1 &&
			!checkNonFilterToursExist({
				pricing,
				filterType: priorityFilterType,
			});

		// Handle tour selection based on conditions
		if (selectedTourFilter && !isAvailable && scheduleInventory) {
			onTourClick?.(null);
		} else if (selectedTourFilter && isAvailable && selectByDefault) {
			if (
				isSingleTime &&
				selectedTourId &&
				selectedVariantId &&
				!selectedTime
			) {
				dispatch(
					setBookingTime({ id, time: scheduleInventory.startTime }),
				);
			}
			if (isSingleFilterVariant && !selectedTourId) {
				dispatch(setBookingTourId({ id, tourId }));
			}
			if (isSingleFilterVariant && !selectedVariantId) {
				dispatch(setBookingVariantId({ id, variantId }));
			}
		}
	}, [
		selectedDate,
		isDesktop,
		filterVsTourIdMapping,
		filterValue,
		product,
		currentBrowsingLanguageCode,
		filterSelected,
		sortedVariantList,
		priorityFilterType,
		selectedTourId,
		pricing,
		selectedVariantId,
		selectedTime,
		selectByDefault,
		id,
		dispatch,
		prevSelectedDate,
		onTourClick,
	]);
};
