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
import { getQueryObjectFromUrl, replacePageQuery } from 'Utils/urlUtils';

import { MULTI_SELECTION_FILTER_ANIMATION_TIMEOUT } from 'Constants/constants';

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
		},
		ref,
	) => {
		const [multipleSelectedOptions, setMultipleSelectedOptions] =
			useState<boolean[]>(selectedOptions);
		const isDesktop = PlatformUtils.isDesktop();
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

		const handleSelection = ({
			identifier,
			isSelected,
			move = true,
			position = TMultiSelectionFilterPosition.DROPDOWN,
		}: {
			identifier: string | number;
			isSelected: boolean;
			move?: boolean;
			position?: TMultiSelectionFilterPosition;
		}) => {
			const selectedOption = options.find(
				option => option.id === identifier,
			);
			if (selectedOption) {
				const updatedSelectedOptions = selectedOptions.map(
					(isOptionSelected, index) =>
						index === selectedOption.initialIndex
							? isSelected
							: isOptionSelected,
				);
				if (shownOptions.find(item => item.id === selectedOption.id)) {
					setShownOptions(() =>
						sortAndUpdateShownOptions(
							shownOptions,
							updatedSelectedOptions,
						),
					);
				}

				setSelectedOptions(updatedSelectedOptions);
				setMultipleSelectedOptions(updatedSelectedOptions);

				if (move && isSelected) {
					/**
					 * need to wait for animation to end, because
					 * the size of option pill is changing and also
					 * wait for product cards to load, because they are
					 * stopping the animation once rendered
					 */
					setTimeout(
						() =>
							setLastSelectedFromHorizontalCarousel(
								selectedOption.id,
							),
						MULTI_SELECTION_FILTER_ANIMATION_TIMEOUT,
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

		const handleMultipleSelection = ({
			identifier,
			isSelected,
		}: {
			identifier: string | number;
			isSelected: boolean;
		}) => {
			const selectedOption = options.find(
				option => option.id === identifier,
			);
			const { id, displayName } = selectedOption!;
			onMultiOptionClick?.(id, displayName, isSelected);
			if (selectedOption) {
				const updatedSelectedOptions = multipleSelectedOptions.map(
					(isOptionSelected, index) =>
						index === selectedOption.initialIndex
							? isSelected
							: isOptionSelected,
				);
				setMultipleSelectedOptions([...updatedSelectedOptions]);
			}
		};

		const handleReset = () => {
			onReset?.(options, selectedOptions);
			setSelectedOptions(options.map(() => false));
			setMultipleSelectedOptions(options.map(() => false));
		};
		const handleApply = () => {
			setSelectedOptions([...multipleSelectedOptions]);

			setShownOptions(() =>
				sortAndUpdateShownOptions(
					shownOptions,
					multipleSelectedOptions,
				),
			);

			onApply?.(options, multipleSelectedOptions);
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
							handleSelection({
								identifier: id,
								isSelected: true,
								position: TMultiSelectionFilterPosition.PILL,
							})
						}
						onDeselect={() =>
							handleSelection({
								identifier: id,
								isSelected: false,
								position: TMultiSelectionFilterPosition.PILL,
							})
						}
					/>
				);
			},
		);

		return (
			<SwiperContainer
				className='filter-container'
				$stickyTop={stickyTop}
				ref={ref}
			>
				<Conditional if={showDropdown}>
					<div>
						<MultiSelectionDropDown
							options={dropdownOptions}
							optionsStates={
								isDesktop
									? selectedOptions
									: multipleSelectedOptions
							}
							onSelect={(_index, isSelected, identifier) =>
								isDesktop
									? handleSelection({
											identifier,
											isSelected,
											move: false,
									  })
									: handleMultipleSelection({
											identifier,
											isSelected,
									  })
							}
							onReset={handleReset}
							onApply={isDesktop ? undefined : handleApply}
							className='pa-slider-item'
							isDesktop={isDesktop}
							drawerAsPortal={!!stickyTop}
							onDropdownClick={onMultiSelectDropdownClick}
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
