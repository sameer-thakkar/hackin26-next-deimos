import { useLayoutEffect, useRef } from 'react';

import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';
import { FadeInAnimate } from 'Components/common/fadeInAnimate';
import { notify } from 'Components/common/notify';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { Info } from 'Assets/commonSvgs';
import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';
import { ChevronDownSvg } from 'Assets/svg/productPage';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { trackEvent } from 'Utils/analytics';

import { NOTIFY_TOAST_TYPES } from 'Constants/constants';

import { TOption, TPickupDropoffLocationFieldProps } from './interface';
import {
	DropdownListItem,
	FieldContainer,
	FieldWrapper,
	StyledDropdownContainer,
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
	ignoredClickElementRefs,
	onOptionSelect,
	isOptionSelectionOpen,
	setIsOptionSelectionOpen,
	className,
	showSingleLocationToastOnDesktop,
	animateChevron,
	type,
}: TPickupDropoffLocationFieldProps) => {
	const hasMultipleOptions = options?.length > 1;

	const fieldRef = useRef<HTMLDivElement>(null);

	useCaptureClickOutside(
		fieldRef,
		() => {
			if (!isMobile) setIsOptionSelectionOpen(false);
		},
		ignoredClickElementRefs,
	);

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
				notify.show(
					type === 'DESTINATION'
						? strings.SHARED_AIRPORT_TRANSFER
								.ONLY_ONE_DESTINATION_AVAILABLE
						: strings.SHARED_AIRPORT_TRANSFER
								.ONLY_ONE_AIRPORT_AVAILABLE,
					NOTIFY_TOAST_TYPES.WARN,
					2000,
				);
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
		}

		setIsOptionSelectionOpen(!isOptionSelectionOpen);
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

	const hasValue = selectedOption || displayValue;

	return (
		<FieldWrapper
			$type={position}
			ref={fieldRef}
			className={className}
			data-qa-marker={`location-field-${label.withValue}`}
		>
			<FieldContainer
				$type={position}
				$clickable={options?.length > 1}
				onClick={handleFieldClick}
				$showNoBorderOnMobile={showNoBorderOnMobile}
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
					data-qa-marker={
						hasValue ? label.withValue : label.withoutValue
					}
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

				{hasMultipleOptions ? (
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
				) : null}

				<FadeInAnimate
					in={
						options?.length > 1 &&
						!isMobile &&
						isOptionSelectionOpen
					}
					key={position}
					WrapperComponent={StyledDropdownContainer}
					wrapperQAMarker={`${label.withValue}-dropdown`}
				>
					{options?.map(option => (
						<DropdownListItem
							key={option.value}
							onClick={e => handleValueClick(option, e)}
							$isSelected={option.value === selectedOption?.value}
							$isUnavailable={!option.isAvailable}
							data-qa-marker={`location-field-${
								label.withValue
							}-option-${option.value}${
								!option.isAvailable ? '-unavailable' : ''
							}`}
						>
							<span className='option-icon'>{optionsIcon}</span>

							<span className='title'>{option.displayValue}</span>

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
									<Info />
									{
										strings.SHARED_AIRPORT_TRANSFER
											.TICKET_TYPE_UNAVAILABLE
									}
								</span>
							</Conditional>
						</DropdownListItem>
					))}
				</FadeInAnimate>
			</FieldContainer>

			<Conditional
				if={options?.length > 1 && isMobile && isOptionSelectionOpen}
			>
				<SlideUpPopup
					popupHeight='50vh'
					backgroundZIndex={1001} // more than header and bottom bar z-index
					showCloseButton
					heading={label.withoutValue}
					onClose={() => setIsOptionSelectionOpen(false)}
				>
					<div className='scroll'>
						{options.map(option => (
							<DropdownListItem
								key={option.value}
								onClick={e => handleValueClick(option, e)}
								$isSelected={
									option.value === selectedOption?.value
								}
								$isUnavailable={!option.isAvailable}
								data-qa-marker={`location-field-${
									label.withValue
								}-option-${option.value}${
									!option.isAvailable ? '-unavailable' : ''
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
										<Info />
										Not available on selected date
									</span>
								</Conditional>

								{option.value === selectedOption?.value ? (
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
