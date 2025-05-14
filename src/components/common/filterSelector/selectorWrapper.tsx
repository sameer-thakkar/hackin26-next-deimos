import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Dropdown, Text } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css, cx } from '@headout/pixie/css';

import { FilterList } from 'Components/common/filterSelector/filterList';
import type { commonProps } from 'Components/common/filterSelector/inteface';
import {
	dropdownTriggerStyles,
	ErrorState,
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

import Conditional from '../conditional';

import { useFiltersData } from './useFiltersData';

export const FilterSelectorWrapper = ({
	id,
	onClosestAvailableClick,
	showLoading,
	toggleAutoScrollTimeEl,
}: commonProps) => {
	const dispatch = useDispatch();
	const [isErrorState, toggleErrorState] = useState(false);
	const [isOpen, toggleDropdown] = useState(false);

	const {
		pricing,
		product,
		booking: {
			selectedDate,
			isDefaultFilterValue,
			filterValue: filterSelected,
		},
	} = useSelector(state => ({
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		product: getProduct(state, id),
	}));
	const { priorityFilterType = '' } = usePriorityFilter({ id });

	const onDefaultTourNotAvailable = useCallback(() => {
		// note: This is done to remove the state update from the immediate call stack and delay its execution until all other state updates happen
		setTimeout(() => {
			toggleDropdown(true);
		}, 0);
	}, []);

	const onTourClick = useCallback(
		(filter?: string | null, userTriggered?: boolean) => {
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
		[],
	);

	useFiltersData({
		priorityFilterType,
		isDesktop: true,
		selectByDefault: isGuidedTourFlow(product),
		id,
		clearBookingObjectOnLangChange: true,
		shouldAutoSelect: true,
		onDefaultTourNotAvailable,
		onTourClick,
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
		if (filterSelected) toggleErrorState(false);
		if (
			isFilterPropertiesFlow(product) &&
			!(window as any)['__wasFilterDropdownOpened']
		) {
			toggleDropdown(true);
			(window as any)['__wasFilterDropdownOpened'] = true;
			return;
		}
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
		toggleErrorState(false);
	}, [selectedDate]);

	const langList = (
		<FilterList
			selectByDefault
			id={id}
			onClosestAvailableClick={closestAvailableStrDate => {
				onClosestAvailableClick({
					dateSelected: closestAvailableStrDate,
				});
				// note: This is done to remove the state update from the immediate call stack and delay its execution until all other state updates happen
				setTimeout(() => {
					toggleDropdown(false);
				}, 0);
			}}
			isDesktop
			clearBookingObjectOnLangChange
			showLoading={showLoading}
			isDropdownOpen={isOpen}
			onTourClick={onTourClick}
			onDefaultTourNotAvailable={onDefaultTourNotAvailable}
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
				onOpenChange={(state: boolean) => {
					if (!filterSelected && !state) {
						toggleErrorState(true);
						return;
					}
					toggleDropdown(state);
				}}
				modal={false}
			>
				<Dropdown.Trigger
					data-qa-markers='select-page-language-selection-dropdown'
					onClick={trackDropdownClick}
					className={cx(
						'selected-item',
						dropdownTriggerStyles(isErrorState),
					)}
				>
					<Conditional if={isErrorState}>
						<ErrorState>
							<InfoCircle width={16} />
							<Text className='error-text'>
								{strings.DROPDOWN_EMPTY_STATE_ERROR_MESSAGE}
							</Text>
						</ErrorState>
					</Conditional>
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
