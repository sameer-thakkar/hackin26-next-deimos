import { useLayoutEffect } from 'react';

import { strings } from '@headout/aqua';
import { Dropdown, Icon } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import type { TToastType } from 'Components/common/notify';
import { notify } from 'Components/common/notify';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';
import { ChevronDownSvg } from 'Assets/svg/productPage';

import { trackEvent } from 'Utils/analytics';

import { NOTIFY_TOAST_TYPES } from 'Constants/constants';

import type { TOption, TPickupDropoffLocationFieldProps } from './interface';
import {
	DropdownListItem,
	FieldContainer,
	FieldWrapper,
	StyledLabel,
} from './style';

export const PickupDropoffLocationField = ({
	position,
	label,
	displayValue,
	options,
	selectedOption,
	fieldIcon,
	optionsIcon,
	isMobile = false,
	showNoBorderOnMobile,
	onOptionSelect,
	isOptionSelectionOpen,
	setIsOptionSelectionOpen,
	className,
	showSingleLocationToastOnDesktop,
	animateChevron,
	type,
	ignoredClickElementRefs,
}: TPickupDropoffLocationFieldProps) => {
	const hasMultipleOptions = options?.length > 1;
	const hasValue = selectedOption || displayValue;

	// Reopens the dropdown if it was open and the user clicked on one of the ignored elements
	useLayoutEffect(() => {
		if (!hasMultipleOptions) return;
		setIsOptionSelectionOpen(false);
		if (isOptionSelectionOpen) {
			setTimeout(() => {
				setIsOptionSelectionOpen(true);
			}, 250);
		}
	}, [position]);

	const handleFieldClick = (
		e: React.MouseEvent<HTMLDivElement, MouseEvent>,
	) => {
		if (!hasMultipleOptions) {
			if (isMobile) {
				notify.show({
					text:
						type === 'DESTINATION'
							? strings.SHARED_AIRPORT_TRANSFER
									.ONLY_ONE_DESTINATION_AVAILABLE
							: strings.SHARED_AIRPORT_TRANSFER
									.ONLY_ONE_AIRPORT_AVAILABLE,
					type: NOTIFY_TOAST_TYPES.WARN as TToastType,
					timeout: 2000,
				});
			} else {
				showSingleLocationToastOnDesktop?.({
					text:
						type === 'DESTINATION'
							? strings.SHARED_AIRPORT_TRANSFER
									.ONLY_ONE_DESTINATION_AVAILABLE
							: strings.SHARED_AIRPORT_TRANSFER
									.ONLY_ONE_AIRPORT_AVAILABLE,
					show: true,
				});
			}
			return;
		}

		trackFilterClick(isOptionSelectionOpen, position);

		if (isMobile) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type':
					position === 'first' ? 'From' : 'To' + ' selection',
			});
			setIsOptionSelectionOpen(!isOptionSelectionOpen);
		}

		e.stopPropagation();
	};

	const handleValueClick = (
		option: TOption,
		e: React.MouseEvent<HTMLDivElement, MouseEvent>,
	) => {
		e.stopPropagation();

		if (!option.isAvailable) {
			return;
		}

		trackFilterValueApplied(position, option.value);

		setTimeout(() => {
			setIsOptionSelectionOpen(false);

			// Delay the selection of the option to allow the dropdown to close
			setTimeout(() => {
				onOptionSelect(option);
			}, 200);

			// Scroll to the class cards container if mobile
			if (isMobile) {
				setTimeout(
					() => {
						const classCardsContainer = document.querySelector(
							'.class-cards-container',
						);

						classCardsContainer?.scrollIntoView({
							behavior: 'smooth',
							block: 'center',
						});
					},

					300,
				);
				return;
			}

			setTimeout(
				() => {
					const tourSelectionBar = document.querySelector(
						'.tour-selection-section',
					);
					tourSelectionBar?.scrollIntoView({
						behavior: 'smooth',
						block: 'nearest',
					});
				},

				300,
			);
		}, 300);
	};

	const triggerContent = (
		<FieldContainer
			$type={position}
			$clickable={options?.length > 1}
			$showNoBorderOnMobile={showNoBorderOnMobile}
			onClick={handleFieldClick}
		>
			<span
				className={`field-icon ${
					isOptionSelectionOpen || (isMobile && !hasValue)
						? 'highlighted'
						: ''
				}`}
			>
				{fieldIcon}
			</span>

			<StyledLabel
				$hasValue={!!hasValue}
				data-qa-marker={hasValue ? label.withValue : label.withoutValue}
			>
				{hasValue ? label.withValue : label.withoutValue}
			</StyledLabel>

			<Conditional if={hasValue}>
				<div
					className='field-value'
					data-qa-marker={`location-field-${label.withValue}-value`}
				>
					{displayValue}
				</div>
			</Conditional>

			{hasMultipleOptions && (
				<div
					className='dropdown-icon'
					data-qa-marker={`location-field-${label.withValue}-chevron`}
				>
					<ChevronDownSvg
						className={`chevron ${
							isOptionSelectionOpen ? 'dropdown-open' : ''
						} ${animateChevron ? 'animate-chevron' : ''}`}
					/>
				</div>
			)}
		</FieldContainer>
	);

	return (
		<FieldWrapper
			$type={position}
			className={className}
			data-qa-marker={`location-field-${label.withValue}`}
		>
			{!isMobile && hasMultipleOptions ? (
				<Dropdown.Root
					open={isOptionSelectionOpen}
					onOpenChange={setIsOptionSelectionOpen}
					modal={false}
				>
					<Dropdown.Trigger asChild>
						{triggerContent}
					</Dropdown.Trigger>

					<Dropdown.Content
						align='start'
						className={css({
							paddingInline: '0px!',
							width: '21.25rem',
						})}
						onInteractOutside={e => {
							if (
								ignoredClickElementRefs.some(ref =>
									ref.current?.contains(e.target as Node),
								)
							) {
								e.preventDefault();
							}
						}}
					>
						{options?.map(option => (
							<Dropdown.Item key={option.value} asChild>
								<DropdownListItem
									$isSelected={
										option.value === selectedOption?.value
									}
									$isUnavailable={!option.isAvailable}
									data-qa-marker={`location-field-${
										label.withValue
									}-option-${option.value}${
										!option.isAvailable
											? '-unavailable'
											: ''
									}`}
									onClick={e => handleValueClick(option, e)}
								>
									<span className='option-icon'>
										{optionsIcon}
									</span>
									<span className='title'>
										{option.displayValue}
									</span>

									<Conditional if={option.isAvailable}>
										<div className='subtext'>
											{strings.FROM}
											<span className='price'>
												{option.priceString}
											</span>
										</div>
									</Conditional>

									<Conditional if={!option.isAvailable}>
										<span className='unavailable'>
											<Icon
												svg={InfoCircle}
												width={20}
												height={20}
											/>
											{
												strings.SHARED_AIRPORT_TRANSFER
													.TICKET_TYPE_UNAVAILABLE
											}
										</span>
									</Conditional>
								</DropdownListItem>
							</Dropdown.Item>
						))}
					</Dropdown.Content>
				</Dropdown.Root>
			) : (
				<>
					{triggerContent}
					<Conditional
						if={
							options?.length > 1 &&
							isMobile &&
							isOptionSelectionOpen
						}
					>
						<SlideUpPopup
							popupHeight='50vh'
							backgroundZIndex={1001}
							showCloseButton
							heading={label.withoutValue}
							onClose={() => setIsOptionSelectionOpen(false)}
						>
							<div className='scroll'>
								{options.map(option => (
									<DropdownListItem
										key={option.value}
										onClick={e =>
											handleValueClick(option, e)
										}
										$isSelected={
											option.value ===
											selectedOption?.value
										}
										$isUnavailable={!option.isAvailable}
										data-qa-marker={`location-field-${
											label.withValue
										}-option-${option.value}${
											!option.isAvailable
												? '-unavailable'
												: ''
										}`}
									>
										<span className='option-icon'>
											{optionsIcon}
										</span>

										<span className='title'>
											{option.displayValue}
										</span>

										<Conditional if={option.isAvailable}>
											<div className='subtext'>
												from
												<span className='price'>
													{option.priceString}
												</span>
											</div>
										</Conditional>

										<Conditional if={!option.isAvailable}>
											<span className='unavailable'>
												Not available on selected date
											</span>
										</Conditional>

										{option.value ===
										selectedOption?.value ? (
											<RadioButtonSelected className='radio' />
										) : (
											<RadioButtonUnselected
												className={
													'radio' +
													(!option.isAvailable
														? ' disabled'
														: '')
												}
											/>
										)}
									</DropdownListItem>
								))}
							</div>
						</SlideUpPopup>
					</Conditional>
				</>
			)}
		</FieldWrapper>
	);
};

function trackFilterClick(isDropdownOpen: boolean, position: string) {
	if (!isDropdownOpen) {
		const filterName =
			position === 'first' ? 'Pickup Location' : 'Dropoff Location';

		trackEvent({
			eventName: 'Variant Filter Clicked',
			'Filter Name': filterName,
		});
	}
}

const trackFilterValueApplied = (position: string, value: string) => {
	const filterName =
		position === 'first' ? 'Pickup Location' : 'Dropoff Location';

	trackEvent({
		eventName: 'Variant Filter Applied',
		'Filter Name': filterName,
		'Filter Value': value,
	});
};
