import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { FilterListItem } from 'Components/common/filterSelector/filterListItem';
import type {
	commonProps,
	onTourSelectProps,
} from 'Components/common/filterSelector/inteface';
import {
	FilterSelectorList,
	SingleFilter,
} from 'Components/common/filterSelector/styles';

import usePreviousProps from 'Hooks/usePreviousProps';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { trackEvent } from 'Utils/analytics';
import {
	checkNonFilterToursExist,
	getAdditionalProperty,
	getFilterVsTourIdMapping,
	hasSingleTimeSlot,
	isSingleDateProduct,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	getPropertyValueLocalisation,
	hasMultipleAvailableVariants,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const FilterList = ({
	id,
	onClosestAvailableClick,
	onTourClick,
	onDefaultTourNotAvailable,
	selectByDefault,
	filterSelected,
	showLoading,
	clearBookingObjectOnLangChange,
	isDropdownOpen,
	isDesktop,
}: commonProps) => {
	const dispatch = useDispatch();

	const setClosestAvailableDate = useCallback(
		({ id, date }: { id: string; date: string }) => {
			dispatch(setBookingDate({ id, date }));
		},
		[dispatch],
	);

	const {
		selectedDate,
		pricing,
		product,
		lang: currentBrowsingLanguageCode,
		booking: { filterValue, selectedTime },
		selectedTourId,
		selectedVariantId,
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		selectedTourId: getSelectedTourId(state, id),
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		lang: getCurrentLanguageCode(state),
		booking: getBooking(state, id),
	}));

	const prevFilterValue = usePreviousProps(filterValue);
	const prevSelectedDate = usePreviousProps(selectedDate);

	const { priorityFilterType = '' } = usePriorityFilter({ id });

	const { currency } = pricing ?? {};
	const filterVsTourIdMapping = useMemo(
		() =>
			getFilterVsTourIdMapping({
				pricing,
				filterType: priorityFilterType,
			}),
		[pricing, priorityFilterType],
	);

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
			variant.tour.additionalPropertiesV2 =
				variant.tour.additionalPropertiesV2.sort(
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
				(prevFilterValue !== filterValue || filterValue !== filter)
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
			clearBookingObjectOnLangChange,
			dispatch,
			filterVsTourIdMapping,
			id,
			onTourClick,
			pricing,
			priorityFilterType,
			product,
		],
	);

	const currentIndex = useMemo(
		() =>
			sortedFiltersList.findIndex((val: any) =>
				val?.tourFilters?.includes(filterValue),
			),
		[sortedFiltersList, filterValue],
	);

	const handleNonAvailableTour = useCallback(
		(closestAvailableStrDate: string, lang: string) => {
			onClosestAvailableClick();
			if (selectedDate === closestAvailableStrDate) return;
			const selectedDateObj = new Date(selectedDate);
			const closestDateObj = new Date(closestAvailableStrDate);
			const leadTime =
				(closestDateObj.getTime() - selectedDateObj.getTime()) /
				TIME.IN_DAYS;
			trackEvent({
				eventName: 'Variant Card CTA Clicked',
				[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
				[ANALYTICS_PROPERTIES.FILTER_NAME]: priorityFilterType,
				[ANALYTICS_PROPERTIES.FILTER_VALUE]: lang,
				[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: Math.floor(leadTime),
			});
			setClosestAvailableDate({
				id,
				date: closestAvailableStrDate,
			});
		},
		[id, onClosestAvailableClick, selectedDate, setClosestAvailableDate],
	);

	useLayoutEffect(() => {
		if (!Object.keys(filterVsTourIdMapping)?.length) return;

		// computation of the default filter
		let selectedTourFilter;

		if (filterValue) {
			selectedTourFilter = filterValue;
		} else if (
			isGuidedTourFlow(product) &&
			filterValue !== null &&
			Object.keys(filterVsTourIdMapping).includes(
				currentBrowsingLanguageCode.toUpperCase(),
			)
		) {
			selectedTourFilter = currentBrowsingLanguageCode.toUpperCase();
		} else if (
			filterValue !== null &&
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

		if (!sortedFiltersList || !selectedTourFilter) return;
		const defaultFilter = selectedTourFilter || filterSelected;

		// Calculating the filtered tour list with the default additional property
		const filteredVariantList = sortedVariantList.filter((tour: any) =>
			getAdditionalProperty(tour.tour, priorityFilterType).includes(
				defaultFilter,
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
			isAvailable,
			tour: tourObj,
		} = selectedTourId && selectedVariant
			? selectedVariant
			: filteredVariantList[0];

		if (
			prevSelectedDate !== selectedDate &&
			Object.keys(filterVsTourIdMapping)?.length !== 1 &&
			!isDesktop
		) {
			onTourClick?.(null);
			return;
		}

		// Caclulating inventory of above tour
		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[tourId ?? '']?.[selectedDate ?? ''];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const isSingleFilterVariant =
			filterVsTourIdMapping[defaultFilter].length === 1 &&
			!checkNonFilterToursExist({
				pricing,
				filterType: priorityFilterType,
			});

		if (
			selectedTourFilter !== filterSelected &&
			(selectByDefault || sortedVariantList.length === 1)
		) {
			if (isAvailable && selectByDefault)
				onTourSelect({
					tourId,
					variantId,
					scheduleInventory,
					defaultSelection: true,
					tourObj,
					filter: defaultFilter,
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
				!selectedTime
			)
				dispatch(
					setBookingTime({ id, time: scheduleInventory.startTime }),
				);
			if (isSingleFilterVariant && !selectedTourId)
				dispatch(setBookingTourId({ id, tourId }));
			if (isSingleFilterVariant && !selectedVariantId)
				dispatch(setBookingVariantId({ id, variantId }));
		}
	}, [sortedVariantList, filterVsTourIdMapping, selectedTime]);

	useEffect(() => {
		if (showLoading) return;
		trackEvent({
			eventName: 'Variants Viewed',
			Values: sortedVariantList.map((variant: any) => {
				const tourFilter = getAdditionalProperty(
					variant.tour,
					priorityFilterType,
				)?.[0];
				const isAvailable = variant.isAvailable;
				return {
					'Variant Name': tourFilter,
					'Is Available': Boolean(isAvailable),
				};
			}),
		});
	}, [isDropdownOpen, showLoading, filterValue]);

	if (Object.keys(filterVsTourIdMapping)?.length === 1)
		return (
			<SingleFilter data-qa-marker='single-language-banner'>
				<div
					className='label'
					data-qa-marker='single-language-banner-label'
				>
					{strings.AVAILABLE_ONLY_IN_LANGUAGE}
				</div>
				<div
					className='filter-name'
					data-qa-marker='single-language-banner-language'
				>
					{getPropertyValueLocalisation({
						product,
						propertyValueLabel: Object.keys(
							filterVsTourIdMapping,
						)[0] as any,
					})}
				</div>
			</SingleFilter>
		);

	return (
		<FilterSelectorList data-qa-marker='guided-tour-language-selection-list'>
			{sortedFiltersList.map((variant: any, idx: number) => {
				const filter = getAdditionalProperty(
					variant.tour,
					priorityFilterType,
				)?.[0];
				return (
					<FilterListItem
						isOpenDated={isTourGroupOpenDated(product)}
						currency={currency}
						tourObj={variant}
						showLoading={showLoading}
						filterValue={filter}
						isDesktop={isDesktop}
						showBorder={
							idx < sortedVariantList.length &&
							idx > 0 &&
							filter !== filterValue &&
							idx != currentIndex + 1
						}
						handleNonAvailableTour={handleNonAvailableTour}
						key={`${variant?.tour?.variantName}-${variant?.variantId}-${variant?.tourId}-${idx}`}
						onTourSelect={onTourSelect}
						id={id}
						isSelected={filter === filterSelected}
					/>
				);
			})}
		</FilterSelectorList>
	);
};
