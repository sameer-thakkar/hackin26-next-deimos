import { useCallback, useEffect, useMemo } from 'react';

import { FilterListItem } from 'Components/common/filterSelector/filterListItem';
import type { commonProps } from 'Components/common/filterSelector/inteface';
import {
	FilterSelectorList,
	SingleFilter,
} from 'Components/common/filterSelector/styles';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { trackEvent } from 'Utils/analytics';
import {
	getAdditionalProperty,
	getFilterVsTourIdMapping,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { getPropertyValueLocalisation } from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingDate } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { TIME } from 'Constants/constants';

import { notify } from '../notify';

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
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const currentLanguageCode = useAppSelector(state =>
		getCurrentLanguageCode(state),
	);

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
	} = useAppSelector(state => ({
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
			notify.show({
				text: `${intl.t('VP_DATE_CHANGED')} ${getHumanReadableDate(
					closestAvailableStrDate,
					currentLanguageCode,
					'MMMM DD',
				)}`,
				type: 'warning',
				timeout: 3000,
			});
			onClosestAvailableClick?.();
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
		[
			id,
			selectedDate,
			setClosestAvailableDate,
			currentLanguageCode,
			intl,
			onClosestAvailableClick,
		],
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

	// Create a unique filters list
	const uniqueFilterItems = useMemo(() => {
		// Create a map to store unique filters and their associated variant data
		const uniqueFiltersMap = new Map<
			string,
			{ variant: any; idx: number }
		>();

		// Process all variants and their filters
		sortedFiltersList.forEach((variant, idx) => {
			const filters =
				getAdditionalProperty(variant.tour, priorityFilterType) || [];

			filters.forEach((filter: string) => {
				// Only store the first variant that contains this filter
				if (!uniqueFiltersMap.has(filter)) {
					uniqueFiltersMap.set(filter, { variant, idx });
				}
			});
		});

		return Array.from(uniqueFiltersMap.entries()).map(
			([filter, { variant, idx }]) => (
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
					key={`filter-${filter}`}
					onTourSelect={onTourSelect}
					id={id}
					isSelected={filter === filterValue}
				/>
			),
		);
	}, [
		sortedFiltersList,
		priorityFilterType,
		product,
		currency,
		showLoading,
		isDesktop,
		sortedVariantList.length,
		filterValue,
		currentIndex,
		handleNonAvailableTour,
		onTourSelect,
		id,
	]);

	if (Object.keys(filterVsTourIdMapping)?.length === 1)
		return (
			<SingleFilter data-qa-marker='single-language-banner'>
				<div
					className='label'
					data-qa-marker='single-language-banner-label'
				>
					{intl.t('AVAILABLE_ONLY_IN_LANGUAGE')}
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
			{uniqueFilterItems}
		</FilterSelectorList>
	);
};
