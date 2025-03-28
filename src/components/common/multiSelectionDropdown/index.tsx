import { useEffect, useRef, useState } from 'react';

import { Button, Checkbox, Dropdown, Filters, Icon } from '@headout/eevee';
import ChevronDownSvg from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import ChevronTopSvg from '@headout/onix/web/ui/chevron/stroke/ChevronTop';
import { getEntityIcon } from '@headout/onix/web/utils/index';

import GenericDrawer from 'Containers/mobile/genericDrawer';

import RenderOneOf from 'Components/common/renderOneOf';

import { CrossIconSvg } from 'Assets/svg/shareItems';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import { strings } from 'Constants/strings';

import {
	BottomSheetHeader,
	BottomSheetHeaderText,
	BottomSheetInnerContainer,
	ButtonsContainer,
	dropDownCheckboxStyles,
	dropDownContentStyles,
} from './styles';
import type { TProps } from './types';

const MultiSelectionDropDown = ({
	options,
	onSelect,
	optionsStates,
	isDesktop,
	onReset,
	onApply,
	drawerAsPortal = false,
	onDropdownClick,
	tempMobileSelections,
}: TProps) => {
	const [isVisible, setIsVisible] = useState(false);
	// Track temporary mobile selections that only commit on Apply
	const [mobileSelectedStates, setMobileSelectedStates] =
		useState(optionsStates);

	// Sync mobile states when dropdown opens or when optionsStates changes
	useEffect(() => {
		setMobileSelectedStates(optionsStates);
	}, [isVisible, optionsStates]);

	const containerRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLDivElement>(null);

	// Reset tempMobileSelections to match optionsStates when drawer closes
	const closeDropdown = () => {
		if (!isDesktop) {
			onSelect(-1, false, '', true); // Add a flag to indicate this is a reset action
		}
		setIsVisible(false);
	};

	useCaptureClickOutside(
		containerRef,
		() => {
			closeDropdown();
		},
		[buttonRef],
	);

	const handleApply = () => {
		if (!isDesktop) {
			// Update parent state with mobile selections
			mobileSelectedStates.forEach((isSelected, index) => {
				if (isSelected !== optionsStates[index]) {
					onSelect(index, isSelected, options[index].identifier);
				}
			});
		}
		onApply?.();
		setIsVisible(false);
	};

	const handleReset = () => {
		if (!isDesktop) {
			const newStates = optionsStates.map(() => false);
			setMobileSelectedStates(newStates);
			// Update parent state with all deselected
			newStates.forEach((_, index) => {
				if (optionsStates[index]) {
					onSelect(index, false, options[index].identifier);
				}
			});
		}
		onReset?.();
		setIsVisible(false);
	};

	if (!options.length) return null;

	const optionComponents = options.map(({ identifier, title }, index) => {
		// Use tempMobileSelections for mobile checkbox states, but optionsStates for the count
		const isSelected = isDesktop
			? optionsStates[index]
			: tempMobileSelections?.[index] ?? optionsStates[index];

		const subCategoryIcon = getEntityIcon({
			entityId: identifier,
			isCategory: false,
		});

		return (
			<Checkbox
				key={identifier}
				onCheckedChange={() => {
					onSelect(index, !isSelected, identifier);
				}}
				id={identifier.toString()}
				size='small'
				variant='unstyled'
				hasCheckAnimation={true}
				defaultChecked={isSelected ? 'yes' : 'no'}
				icon={
					<Icon
						svg={subCategoryIcon}
						name={identifier.toString()}
						aria-label={`${title} icon`}
						width={16}
						height={16}
					/>
				}
				iconAriaLabel={`${title} icon`}
				text={title}
				labelAlignment='leading'
				className={dropDownCheckboxStyles}
			/>
		);
	});

	// Always use optionsStates for the count
	const numberOfSelectedItems = optionsStates.filter(
		isSelected => isSelected,
	).length;

	return (
		<Dropdown.Root open={isVisible}>
			<Dropdown.Trigger asChild>
				<Filters
					variant='chip selector'
					text={strings.CATEGORIES}
					state={numberOfSelectedItems > 0 ? 'applied' : 'default'}
					size='small'
					onClick={() => {
						setIsVisible(!isVisible);
						onDropdownClick?.();
					}}
					selectedCount={numberOfSelectedItems}
					counterPosition='leading'
					trailingIcon={
						<Icon
							svg={isVisible ? ChevronTopSvg : ChevronDownSvg}
							aria-label={
								isVisible ? 'chevron up' : 'chevron down'
							}
						/>
					}
				/>
			</Dropdown.Trigger>

			<RenderOneOf
				positionalConditions={[Boolean(isDesktop), !isDesktop]}
			>
				<Dropdown.Portal>
					<Dropdown.Content
						className={dropDownContentStyles}
						onInteractOutside={closeDropdown}
						onEscapeKeyDown={closeDropdown}
						side='bottom'
						align='start'
					>
						{optionComponents}
					</Dropdown.Content>
				</Dropdown.Portal>

				<div ref={containerRef}>
					<GenericDrawer
						isVisible={isVisible}
						setIsVisible={setIsVisible}
						cta={
							<ButtonsContainer>
								<Button
									as='button'
									size='medium'
									variant='tertiary'
									btnType='black'
									primaryText={strings.RESET}
									onClick={handleReset}
									data-qa-marker={'reset-button'}
									data-qa-id={'reset-button'}
								/>
								<Button
									as='button'
									size='medium'
									variant='primary'
									primaryText={strings.APPLY}
									onClick={handleApply}
									data-qa-marker={'apply-button'}
									data-qa-id={'apply-button'}
								/>
							</ButtonsContainer>
						}
						asPortal={drawerAsPortal}
						isOverHeader
					>
						<BottomSheetHeader>
							<BottomSheetHeaderText>
								{strings.CATEGORIES}
							</BottomSheetHeaderText>
							<CrossIconSvg onClick={closeDropdown} />
						</BottomSheetHeader>
						<BottomSheetInnerContainer>
							{optionComponents}
						</BottomSheetInnerContainer>
					</GenericDrawer>
				</div>
			</RenderOneOf>
		</Dropdown.Root>
	);
};

export default MultiSelectionDropDown;
