import { forwardRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { SwiperContainer } from 'Containers/common/personaAffinity/filterBox/styles';

import Conditional from 'Components/common/conditional';
import type {
	TMultiSelectionFilterOptionItem,
	TMultiSelectionFilterProps,
} from 'Components/common/multiSelectionFilter/interface';
import { TMultiSelectionFilterPosition } from 'Components/common/multiSelectionFilter/interface';
import PillSingleSelector from 'Components/common/pillSingleSelector';

import PlatformUtils from 'Utils/platformUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { updateOptionInUrlParams } from './utils';

const MultiSelectionDropDown = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MultiSelectionDropDown' */ 'Components/common/multiSelectionDropdown'
		),
);

const MultiSelectionFilter = forwardRef<
	HTMLDivElement,
	TMultiSelectionFilterProps
>(
	(
		{
			options,
			selectedOptions,
			setSelectedOptions,
			onSelection,
			showDropdown,
			onReset,
			useUrlUpdates,
			urlConfigKey,
			stickyTop,
			onApply,
			onMultiSelectDropdownClick,
			onMultiOptionClick,
			swiperContainerClassName,
		},
		ref,
	) => {
		const isDesktop = PlatformUtils.isDesktop();
		const [tempMobileSelections, setTempMobileSelections] =
			useState<boolean[]>(selectedOptions);

		// Sync temp selections when selectedOptions changes
		useEffect(() => {
			setTempMobileSelections(selectedOptions);
		}, [selectedOptions]);

		const getOptionsByPosition = (
			position: TMultiSelectionFilterPosition,
		) => {
			return options.filter(option =>
				option.positions.includes(position),
			);
		};
		const sortAndUpdateShownOptions = (
			shownOptions: TMultiSelectionFilterOptionItem[],
			updatedSelectedOptions: boolean[],
		): TMultiSelectionFilterOptionItem[] => {
			return [...shownOptions].sort((a, b) => {
				const isASelected = updatedSelectedOptions[
					options.find(({ id }) => id === a.id)!.initialIndex
				]
					? 1
					: 0;
				const isBSelected = updatedSelectedOptions[
					options.find(({ id }) => id === b.id)!.initialIndex
				]
					? 1
					: 0;
				return isBSelected - isASelected;
			});
		};

		const [shownOptions, setShownOptions] = useState(() =>
			sortAndUpdateShownOptions(
				getOptionsByPosition(TMultiSelectionFilterPosition.PILL),
				selectedOptions,
			),
		);
		const [
			lastSelectedFromHorizontalCarousel,
			setLastSelectedFromHorizontalCarousel,
		] = useState<string | number | null>(null);
		const { asPath } = useRouter();
		const query = getQueryObjectFromUrl(
			typeof window !== 'undefined' ? window.location.href : asPath,
		);

		useEffect(() => {
			if (!lastSelectedFromHorizontalCarousel) return;
			const element = document.querySelector(
				`[data-selector='pa-slider-${lastSelectedFromHorizontalCarousel}']`,
			);
			element?.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
				inline: 'center',
			});
		}, [lastSelectedFromHorizontalCarousel]);

		useEffect(() => {
			if (query && urlConfigKey && useUrlUpdates) {
				let selectedUrlOptions = query[urlConfigKey] ?? '';

				if (!Array.isArray(selectedUrlOptions)) {
					selectedUrlOptions =
						decodeURIComponent(selectedUrlOptions).split(', ');
				}

				const updatedUrlOptions = selectedOptions;
				selectedUrlOptions.forEach(optionId => {
					const idx = options.findIndex(
						({ id }) => id.toString() === optionId,
					);
					if (idx >= 0) {
						updatedUrlOptions[idx] = true;
					}
				});
				setSelectedOptions(updatedUrlOptions);
				sortAndUpdateShownOptions(shownOptions, updatedUrlOptions);
			}
		}, [urlConfigKey, useUrlUpdates]);

		const handleMultipleSelection = ({
			identifier,
			isSelected,
			isReset,
		}: {
			identifier: string | number;
			isSelected: boolean;
			isReset?: boolean;
		}) => {
			if (isReset) {
				// Reset temp selections to match parent state
				setTempMobileSelections([...selectedOptions]);
				return;
			}

			const selectedOption = options.find(
				option => option.id === identifier,
			);
			const { id, displayName } = selectedOption!;
			onMultiOptionClick?.(id, displayName, isSelected);

			if (selectedOption) {
				const updatedSelectedOptions = [...tempMobileSelections];
				updatedSelectedOptions[selectedOption.initialIndex] =
					isSelected;
				setTempMobileSelections(updatedSelectedOptions);
			}
		};

		const handleReset = () => {
			const newSelections = options.map(() => false);
			setTempMobileSelections(newSelections);
			setSelectedOptions(newSelections);
			onReset?.(options, newSelections);
		};

		const handleApply = () => {
			// Update parent state with mobile selections
			setSelectedOptions([...tempMobileSelections]);
			setTempMobileSelections([...tempMobileSelections]);

			// Update shown options
			setShownOptions(() =>
				sortAndUpdateShownOptions(shownOptions, tempMobileSelections),
			);

			// Notify parent component
			onApply?.(options, tempMobileSelections);
		};

		const handlePillSelection = ({
			identifier,
			isSelected,
			position = TMultiSelectionFilterPosition.PILL,
		}: {
			identifier: string | number;
			isSelected: boolean;
			position?: TMultiSelectionFilterPosition;
		}) => {
			const selectedOption = options.find(
				option => option.id === identifier,
			);
			if (selectedOption) {
				const updatedSelectedOptions = [...selectedOptions];
				updatedSelectedOptions[selectedOption.initialIndex] =
					isSelected;

				setSelectedOptions(updatedSelectedOptions);
				setTempMobileSelections(updatedSelectedOptions);

				if (shownOptions.find(item => item.id === selectedOption.id)) {
					setShownOptions(() =>
						sortAndUpdateShownOptions(
							shownOptions,
							updatedSelectedOptions,
						),
					);
				}

				if (useUrlUpdates && urlConfigKey) {
					updateOptionInUrlParams(
						selectedOption,
						isSelected,
						urlConfigKey,
						query,
					);
				}

				onSelection?.(selectedOption, position, isSelected);
			}
		};

		const dropdownOptions = getOptionsByPosition(
			isDesktop
				? TMultiSelectionFilterPosition.DROPDOWN
				: TMultiSelectionFilterPosition.DRAWER,
		).map(({ id, displayName, icon: { url: iconUrl } }) => ({
			identifier: id,
			title: displayName,
			iconUrl,
		}));

		const horizontalCarouselOptionPills = shownOptions.map(
			({ id, icon: { url: iconUrl }, displayName, initialIndex }) => {
				return (
					<PillSingleSelector
						key={`multiselection-field-${id}`}
						dataSelector={`pa-slider-${id}`}
						className='pa-slider-item'
						text={displayName}
						icon={{
							url: iconUrl,
						}}
						isSelected={selectedOptions[initialIndex]}
						onSelect={() =>
							handlePillSelection({
								identifier: id,
								isSelected: true,
								position: TMultiSelectionFilterPosition.PILL,
							})
						}
						onDeselect={() =>
							handlePillSelection({
								identifier: id,
								isSelected: false,
								position: TMultiSelectionFilterPosition.PILL,
							})
						}
						id={id.toString()}
					/>
				);
			},
		);

		return (
			<SwiperContainer
				className={`filter-container${
					swiperContainerClassName
						? ` ${swiperContainerClassName}`
						: ''
				}`}
				$stickyTop={stickyTop}
				ref={ref}
			>
				<Conditional if={showDropdown}>
					<div>
						<MultiSelectionDropDown
							options={dropdownOptions}
							optionsStates={selectedOptions}
							onSelect={(
								_index,
								isSelected,
								identifier,
								isReset,
							) =>
								isDesktop
									? handlePillSelection({
											identifier,
											isSelected,
											position:
												TMultiSelectionFilterPosition.DROPDOWN,
									  })
									: handleMultipleSelection({
											identifier,
											isSelected,
											isReset,
									  })
							}
							onReset={handleReset}
							onApply={isDesktop ? undefined : handleApply}
							className='pa-slider-item'
							isDesktop={isDesktop}
							drawerAsPortal={!!stickyTop}
							onDropdownClick={onMultiSelectDropdownClick}
							tempMobileSelections={tempMobileSelections}
						/>
					</div>
				</Conditional>
				<>{horizontalCarouselOptionPills}</>
			</SwiperContainer>
		);
	},
);

MultiSelectionFilter.displayName = 'MultiSelectionFilter';
export default MultiSelectionFilter;
