import { ReactNode, useEffect, useRef } from 'react';
import isEqual from 'lodash.isequal';

import Conditional from 'Components/common/conditional';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import {
	LocationPinIcon,
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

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
		const isAndroid = /android/i.test(navigator.userAgent);

		// Android pushes up the input field when keyboard is opened, before bringing it back down to the middle
		// This prevents that from happening
		if (isAndroid) {
			setTimeout(() => {
				inputRef.current?.focus();
			}, 100);

			return;
		}

		inputRef.current?.focus();

		setTimeout(() => {
			window?.scrollTo(0, 50);
		}, 100);
	}, []);

	useEffect(() => {
		// Prevent iOS from moving the input out of the view when keyboard is opened
		window.scrollTo(0, inputRef.current?.offsetTop ?? 0);
	});

	const handleListItemClick = (value: T) => {
		onOptionSelect(value);
	};

	const handleInputChange = (query: string) => {
		onQueryChange?.(query);
	};

	return (
		<SlideUpPopup showCloseButton onClose={onCloseSheet} heading={heading}>
			<Conditional if={onQueryChange}>
				<Field
					icon={<LocationPinIcon />}
					onInputValueChange={handleInputChange}
					ref={inputRef}
					value={query}
					placeholder='Search for a location'
					onClick={
						query ? () => inputRef.current?.select() : undefined
					}
					onFocus={() => inputRef.current?.scroll(0, 100)}
				/>
			</Conditional>

			<Conditional if={!!loading}>
				<StyledLoadingContainer>{loading}</StyledLoadingContainer>
			</Conditional>

			<Conditional if={!!noResults}>
				<StyledLoadingContainer>{noResults}</StyledLoadingContainer>
			</Conditional>

			<StyledRadioList>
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
