import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from 'react';

import { Dropdown, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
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

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { trackEvent } from 'Utils/analytics';
import {
	checkNonFilterToursExist,
	getFilterVsTourIdMapping,
} from 'Utils/bookingFlowUtils';
import { getPriceFetchingStatusByProductId } from 'Utils/pricingUtils';
import {
	getPropertyTypeLocalisation,
	getPropertyValueLocalisation,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingFilterValue } from 'Actions/booking';

import { useFiltersData } from './useFiltersData';

export const FilterSelectorWrapper = ({
	id,
	onClosestAvailableClick,
	showLoading,
	toggleAutoScrollTimeEl,
	isNewSelectPage = false,
}: commonProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const [isErrorState, toggleErrorState] = useState(false);
	const [isOpen, toggleDropdown] = useState(false);

	const {
		pricing,
		isPricingFetchInProgress,
		product,
		booking: {
			selectedDate,
			isDefaultFilterValue,
			filterValue: filterSelected,
		},
	} = useAppSelector(state => ({
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		isPricingFetchInProgress: getPriceFetchingStatusByProductId(
			state,
			Number(id),
		),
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

	const isSingleFilter = useMemo(() => {
		const filterTypeVsFilterValueMap =
			getPropertyTypeToPropertyValueMap(product);
		return filterTypeVsFilterValueMap[priorityFilterType].length === 1;
	}, [pricing?.tours.length]);

	const trackDropdownClick = () => {
		if (!isOpen) trackEvent({ eventName: 'Variant Filter Clicked' });
	};

	const defaultFallbackString = isGuidedTourFlow(product)
		? intl.t('CHOOSE_LANGUAGE')
		: intl.t('CHOOSE_OPTION');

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

	useEffect(() => {
		const filterVsTourIdMapping = getFilterVsTourIdMapping({
			pricing,
			filterType: priorityFilterType,
		});
		const isSingleFilterVariant =
			filterVsTourIdMapping[filterSelected]?.length === 1 &&
			!checkNonFilterToursExist({
				pricing,
				filterType: priorityFilterType,
			});
		const selectedFilterTourId = filterVsTourIdMapping[filterSelected]?.[0];

		if (
			isSingleFilterVariant &&
			filterSelected &&
			!isPricingFetchInProgress &&
			selectedDate &&
			pricing?.inventoryMapByDate?.[selectedDate] &&
			!pricing?.inventoryMapByTourDate?.[selectedFilterTourId]?.[
				selectedDate
			]
		)
			dispatch(
				setBookingFilterValue({
					id,
					filterValue: null,
				}),
			);
	}, [selectedDate, isPricingFetchInProgress]);

	const filterList = (
		<FilterList
			selectByDefault
			id={id}
			onClosestAvailableClick={() => {
				onClosestAvailableClick?.();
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

	if (isSingleFilter) return filterList;

	return (
		<SelectorWrapper>
			<div
				className={
					isNewSelectPage
						? css({
								textStyle: 'heading.regular',
						  })
						: css({
								textStyle: 'heading.medium',
								fontWeight: 'font.weight.500',
								fontFamily: 'font.family.hd',
								letterSpacing: 'ls.8',
						  })
				}
				data-qa-markers='select-page-language-selection-label'
			>
				{isGuidedTourFlow(product)
					? intl.t('SELECT_PREFERRED_LANGUAGE')
					: getPropertyTypeLocalisation({
							product,
							propertyTypeLabel: priorityFilterType,
					  }) ?? intl.t('CHOOSE_OPTION')}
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
								{intl.t('DROPDOWN_EMPTY_STATE_ERROR_MESSAGE')}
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
					{filterList}
				</Dropdown.Content>
			</Dropdown.Root>
		</SelectorWrapper>
	);
};
