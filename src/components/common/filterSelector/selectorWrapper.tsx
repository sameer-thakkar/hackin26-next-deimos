import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Dropdown } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import { FilterList } from 'Components/common/filterSelector/filterList';
import type { commonProps } from 'Components/common/filterSelector/inteface';
import {
	dropdownTriggerStyles,
	SelectorWrapper,
} from 'Components/common/filterSelector/styles';

import { Chevron } from 'Assets/commonSvgs';

import usePreviousProps from 'Hooks/usePreviousProps';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { trackEvent } from 'Utils/analytics';
import { getFilterVsTourIdMapping } from 'Utils/bookingFlowUtils';
import {
	getPropertyTypeLocalisation,
	getPropertyValueLocalisation,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { setBookingFilterValue } from 'Actions/booking';

import { strings } from 'Constants/strings';

import { useOnDwebDateChange } from './useOnDwebDateChange';

export const FilterSelectorWrapper = ({
	id,
	onClosestAvailableClick,
	filterSelected,
	showLoading,
	toggleAutoScrollTimeEl,
}: commonProps) => {
	const [isOpen, toggleDropdown] = useState(false);

	const {
		pricing,
		product,
		booking: { selectedDate, isDefaultFilterValue, filterValue },
	} = useSelector(state => ({
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		product: getProduct(state, id),
	}));

	const dispatch = useDispatch();

	const { priorityFilterType = '' } = usePriorityFilter({ id });

	useOnDwebDateChange({
		priorityFilterType,
		isDesktop: true,
		filterValue,
		product,
		currentBrowsingLanguageCode: getCurrentLanguageCode(id),
		filterSelected: filterSelected ?? '',
		pricing,
		selectByDefault: true,
		id,
		onTourClick: (filter, userTriggered) => {
			dispatch(
				setBookingFilterValue({
					id,
					filterValue: filter as string,
					defaultSelection: !userTriggered,
				}),
			);
			if (!filter) {
				toggleDropdown(true);
				return;
			}
			toggleDropdown(false);
			if (isGuidedTourFlow(product)) toggleAutoScrollTimeEl?.(true);
		},
	});

	const isSingleLanguage = useMemo(() => {
		const filterTypeVsFilterValueMap =
			getPropertyTypeToPropertyValueMap(product);
		return filterTypeVsFilterValueMap[priorityFilterType].length === 1;
	}, [pricing?.tours.length]);

	const trackDropdownClick = () => {
		if (!isOpen) trackEvent({ eventName: 'Variant Filter Clicked' });
	};

	const defaultFallbackString = isGuidedTourFlow(product)
		? strings.CHOOSE_LANGUAGE
		: strings.CHOOSE_OPTION;

	useLayoutEffect(() => {
		if (filterSelected && isFilterPropertiesFlow(product)) return;
		if (
			filterSelected &&
			isGuidedTourFlow(product) &&
			!isDefaultFilterValue
		) {
			toggleDropdown(false);
			return;
		}
		toggleDropdown(true);
	}, [filterSelected, selectedDate]);

	useEffect(() => {
		if (!isFilterPropertiesFlow(product)) return;
		toggleDropdown(true);
	}, [selectedDate]);

	const langList = (
		<FilterList
			selectByDefault
			id={id}
			onClosestAvailableClick={() => {
				onClosestAvailableClick();
				// note: This is done to remove the state update from the immediate call stack and delay its execution until all other state updates happen
				setTimeout(() => {
					toggleDropdown(false);
				}, 0);
			}}
			filterSelected={filterSelected}
			isDesktop
			clearBookingObjectOnLangChange
			showLoading={showLoading}
			isDropdownOpen={isOpen}
			onTourClick={(filter, userTriggered) => {
				dispatch(
					setBookingFilterValue({
						id,
						filterValue: filter as string,
						defaultSelection: !userTriggered,
					}),
				);
				if (!filter) {
					toggleDropdown(true);
					return;
				}
				toggleDropdown(false);
				if (isGuidedTourFlow(product)) toggleAutoScrollTimeEl?.(true);
			}}
			onDefaultTourNotAvailable={() => {
				// note: This is done to remove the state update from the immediate call stack and delay its execution until all other state updates happen
				setTimeout(() => {
					toggleDropdown(true);
				}, 0);
			}}
		/>
	);

	if (isSingleLanguage) return langList;

	return (
		<SelectorWrapper>
			<div
				className='lang-filter-label'
				data-qa-markers='select-page-language-selection-label'
			>
				{isGuidedTourFlow(product)
					? strings.SELECT_PREFERRED_LANGUAGE
					: getPropertyTypeLocalisation({
							product,
							propertyTypeLabel: priorityFilterType,
					  }) ?? strings.CHOOSE_OPTION}
			</div>

			<Dropdown.Root
				open={isOpen}
				onOpenChange={toggleDropdown}
				modal={false}
			>
				<Dropdown.Trigger
					data-qa-markers='select-page-language-selection-dropdown'
					onClick={trackDropdownClick}
					className={cx('selected-item', dropdownTriggerStyles)}
				>
					{filterSelected
						? getPropertyValueLocalisation({
								product,
								propertyValueLabel: filterSelected,
						  })
						: defaultFallbackString}
					<Chevron orientation={isOpen ? 'up' : 'down'} />
				</Dropdown.Trigger>

				<Dropdown.Content
					width='full'
					className={css({
						width: '25rem',
						zIndex: '100',
					})}
					data-qa-marker='select-page-language-selection-dropdown-menu'
					avoidCollisions={false}
				>
					{langList}
				</Dropdown.Content>
			</Dropdown.Root>
		</SelectorWrapper>
	);
};
