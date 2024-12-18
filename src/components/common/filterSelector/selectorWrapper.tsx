import type { MouseEventHandler } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { FilterList } from 'Components/common/filterSelector/filterList';
import type { commonProps } from 'Components/common/filterSelector/inteface';
import {
	DropDown,
	DropDownMenu,
	SelectorWrapper,
} from 'Components/common/filterSelector/styles';

import { Chevron } from 'Assets/commonSvgs';

import usePriorityFilter from 'Hooks/usePriorityFilter';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { trackEvent } from 'Utils/analytics';
import {
	getPropertyTypeLocalisation,
	getPropertyValueLocalisation,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { setBookingFilterValue } from 'Actions/booking';

import { strings } from 'Constants/strings';

export const FilterSelectorWrapper = ({
	id,
	onClosestAvailableClick,
	filterSelected,
	showLoading,
	toggleAutoScrollTimeEl,
	datePickerRef,
}: commonProps) => {
	const dialogRef = useRef<HTMLDialogElement | null>(null);
	const dropdownRef = useRef<HTMLDivElement | null>(null);
	const [isOpen, toggleDropdown] = useState(false);

	const {
		pricing: { tours },
		product,
		booking: { selectedDate, isDefaultFilterValue, filterValue },
	} = useSelector(state => ({
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		product: getProduct(state, id),
	}));

	const dispatch = useDispatch();

	const { priorityFilterType = '' } = usePriorityFilter({ id });

	const isSingleLanguage = useMemo(() => {
		const filterTypeVsFilterValueMap =
			getPropertyTypeToPropertyValueMap(product);
		return filterTypeVsFilterValueMap[priorityFilterType].length === 1;
	}, [tours]);

	const handleOutsideClick = (e: MouseEvent) => {
		if (
			dropdownRef.current?.contains(e.target as Node) ||
			datePickerRef?.current?.contains(e.target as Node)
		)
			return;

		if (!dialogRef.current?.contains(e.target as Node) && filterValue)
			toggleDropdown(false);
	};
	const handleEscapePress = (e: KeyboardEvent) => {
		if (e.key === 'Escape') toggleDropdown(false);
	};
	const handleDropDownToggle: MouseEventHandler<HTMLDivElement> = e => {
		if (!isOpen) trackEvent({ eventName: 'Variant Filter Clicked' });
		if (!dialogRef.current?.contains(e.target as Node))
			toggleDropdown(state => !state);
	};
	const defaultFallbackString = isGuidedTourFlow(product)
		? strings.CHOOSE_LANGUAGE
		: strings.CHOOSE_OPTION;

	useEffect(() => {
		if (isOpen) {
			document.addEventListener('click', handleOutsideClick);
			document.addEventListener('keydown', handleEscapePress);
		} else {
			document.removeEventListener('click', handleOutsideClick);
			document.removeEventListener('keydown', handleEscapePress);
		}

		return () => {
			document.removeEventListener('click', handleOutsideClick);
			document.removeEventListener('keydown', handleEscapePress);
		};
	}, [isOpen]);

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
			<DropDown
				ref={dropdownRef}
				data-qa-markers='select-page-language-selection-dropdown'
				onClick={handleDropDownToggle}
			>
				<div className='selected-item'>
					{filterSelected
						? getPropertyValueLocalisation({
								product,
								propertyValueLabel: filterSelected,
						  })
						: defaultFallbackString}
				</div>
				<Chevron orientation={isOpen ? 'up' : 'down'} />
				<DropDownMenu
					ref={dialogRef}
					open={isOpen}
					data-qa-marker='select-page-language-selection-dropdown-menu'
				>
					{langList}
				</DropDownMenu>
			</DropDown>
		</SelectorWrapper>
	);
};
