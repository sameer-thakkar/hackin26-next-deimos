import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { FilterListItem } from 'Components/common/filterSelector/filterListItem';
import type { commonProps } from 'Components/common/filterSelector/inteface';
import {
	FilterSelectorList,
	SingleFilter,
} from 'Components/common/filterSelector/styles';

import usePriorityFilter from 'Hooks/usePriorityFilter';
import { trackEvent } from 'Utils/analytics';
import {
	getAdditionalProperty,
	getFilterVsTourIdMapping,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getPropertyValueLocalisation } from 'Utils/productUtils';
import {
	getBooking,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { setBookingDate } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { useFiltersData } from './useFiltersData';

export const FilterList = ({
	id,
	onClosestAvailableClick,
	onTourClick,
	onDefaultTourNotAvailable,
	selectByDefault,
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
		booking: { filterValue },
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		selectedTourId: getSelectedTourId(state, id),
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
	}));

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

	const { sortedFiltersList, sortedVariantList, onTourSelect } =
		useFiltersData({
			priorityFilterType,
			isDesktop: Boolean(isDesktop),
			id,
			clearBookingObjectOnLangChange,
			onTourClick,
			shouldAutoSelect: !isDesktop,
			selectByDefault,
			onDefaultTourNotAvailable,
		});

	const currentIndex = useMemo(
		() =>
			sortedFiltersList.findIndex((val: any) =>
				val?.tourFilters?.includes(filterValue),
			),
		[sortedFiltersList, filterValue],
	);

	const handleNonAvailableTour = useCallback(
		(closestAvailableStrDate: string, lang: string) => {
			onClosestAvailableClick(closestAvailableStrDate);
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
						isSelected={filter === filterValue}
					/>
				);
			})}
		</FilterSelectorList>
	);
};
