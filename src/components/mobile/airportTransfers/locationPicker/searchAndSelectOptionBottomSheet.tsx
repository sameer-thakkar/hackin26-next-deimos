import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import isEqual from 'lodash.isequal';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import {
	LocationPinIcon,
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

import { MWEB_BOTTOM_SHEET_HEIGHT_VIEWPORT_UNITS } from 'Constants/airportTransfers';

import { Field } from '../field';

import {
	StyledListItem,
	StyledLoadingContainer,
	StyledRadioList,
	StyledTextWrapper,
} from './styles';

export type TSearchAndSelectOptionBottomSheet<T> = {
	query?: string;
	options: {
		label: string;
		subLabel?: string;
		value: T;
	}[];
	heading: string;
	onCloseSheet: (value: boolean) => void;
	selectedOption: T;
	onOptionSelect: (value: T) => void;
	onQueryChange?: (value: string) => void;
	navigation: ReactNode;
	listIcon: ReactNode;
	loading?: ReactNode;
	noResults?: ReactNode;
	selectedTab?: string;
};

export const SearchAndSelectOptionBottomSheet = <T extends unknown>({
	query,
	options,
	onOptionSelect,
	onCloseSheet,
	heading,
	onQueryChange,
	selectedOption: selected,
	navigation,
	listIcon,
	loading,
	noResults,
}: TSearchAndSelectOptionBottomSheet<T>) => {
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		setTimeout(() => {
			inputRef.current?.focus();
		}, 310);
	}, []);

	const handleListItemClick = (value: T) => {
		onOptionSelect(value);
	};

	const handleInputChange = (query: string) => {
		onQueryChange?.(query);
		if (!query) {
			onOptionSelect('' as any);
		}
	};

	const onClear = () => {
		handleInputChange('');
		onOptionSelect('' as any);
	};

	return (
		<SlideUpPopup
			showCloseButton
			onClose={onCloseSheet}
			heading={heading}
			popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_VIEWPORT_UNITS}
		>
			<Conditional if={onQueryChange}>
				<Field
					icon={<LocationPinIcon />}
					onInputValueChange={handleInputChange}
					ref={inputRef}
					value={query}
					placeholder={
						strings.PRIVATE_AIRPORT_TRANSFER.ENTER_DESTINATION
					}
					onClick={
						query ? () => inputRef.current?.select() : undefined
					}
					onFocus={() => inputRef.current?.scroll(0, 100)}
					onClear={onClear}
					showClearButton
					qaMarker='input-Search for a location'
				/>
			</Conditional>

			<Conditional if={!!loading}>
				<StyledLoadingContainer>{loading}</StyledLoadingContainer>
			</Conditional>

			<Conditional if={!!noResults}>
				<StyledLoadingContainer>{noResults}</StyledLoadingContainer>
			</Conditional>

			<StyledRadioList data-qa-marker='location-list-container'>
				{options.map(option => (
					<StyledListItem
						key={option.label + (option.subLabel ?? '')}
						onClick={() => handleListItemClick(option.value)}
						data-qa-marker='radio-list-item'
						$isSelected={isEqual(selected, option.value)}
					>
						{listIcon}

						<StyledTextWrapper
							$isSelected={isEqual(selected, option.value)}
						>
							<span className='title'>{option.label}</span>

							{option.subLabel && (
								<span className='subtitle'>
									{option.subLabel}
								</span>
							)}
						</StyledTextWrapper>

						{isEqual(selected, option.value) ? (
							<RadioButtonSelected className='radio' />
						) : (
							<RadioButtonUnselected className='radio' />
						)}
					</StyledListItem>
				))}
			</StyledRadioList>

			{navigation}
		</SlideUpPopup>
	);
};
