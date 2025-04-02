import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import AirplaneFilled from '@headout/onix/web/ui/fill/AirplaneFilled';
import LocationFilled from '@headout/onix/web/ui/fill/LocationFilled';
import Airplane from '@headout/onix/web/ui/stroke/Airplane';
import Location from '@headout/onix/web/ui/stroke/Location';

import { SwapButton } from 'Components/common/airportTransfers/selectPage/styles';

import { SwapIcon } from 'Assets/svg/airportTransfers/search';
import {
	ArrowInCircleSVG,
	ReturnSVG,
} from 'Assets/svg/airportTransfers/sharedAirportTransfersSelectPage';
import { Arrow } from 'Assets/svg/homePage';

import { trackEvent } from 'Utils/analytics';
import { getPricing } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import {
	DIRECTION_OPTIONS,
	TRIP_TYPE_OPTIONS,
} from 'Constants/sharedAirportTransfers';

import { PickupDropoffLocationField } from '../pickupDropoffLocationField';
import { RoundTripValidityBanner } from '../roundTripValidityBanner';

import type { TSearchUnitProps } from './interface';
import {
	BorderedContainer,
	FlexContainer,
	InputsWrapper,
	OneTripTypeText,
	SearchUnitContainer,
	TabButton,
} from './style';
import {
	animateSwapLocationFields,
	closeAndOpenAlreadyOpenDropdown,
	generateOptions,
	getFirstLocationFieldToOpen,
	getTerminalDisplayValue,
	getTripTypeLabelMap,
	shouldShowRoundTripValidityBanner,
} from './utils';

const LOCATION_FIELD_CLASS = 'location-field';

export function SearchUnit({
	isMobile = false,
	potentialPropertyValuesMap,
	availableTourIdPropertiesMap,
	selectionState,
	setSelectionState,
	availableTerminals,
	availableDestinations,
	selectedDate,
	isTerminalOptionsOpen,
	setIsTerminalOptionsOpen,
	isDestinationOptionsOpen,
	setIsDestinationOptionsOpen,
	showSingleLocationToastOnDesktop,
}: TSearchUnitProps) {
	const tripType = selectionState.TRIP_TYPE;
	const selectedDirection = selectionState.DIRECTION;

	const [direction, setDirection] = useState<'FROM_AIRPORT' | 'TO_AIRPORT'>(
		selectedDirection,
	);

	useEffect(() => {
		if (isMobile) {
			updateLocationFieldsOrderOnMweb(selectedDirection);
		}
	}, [isMobile]);

	useEffect(() => {
		// Sync on mismatch of local and global state on mobile
		if (selectedDirection !== direction) {
			setDirection(selectedDirection);

			if (!isMobile) return;
			// Change order of location fields based on direction on mobile,
			// since order on mobile is not in sync with the direction state

			updateLocationFieldsOrderOnMweb(selectedDirection);
		}
	}, [selectedDirection, direction, isMobile]);

	const router = useRouter();
	const tgid = router.query.id as string;

	const swapButtonRef = useRef<HTMLButtonElement>(null);

	const pricing = useSelector((state: any) => getPricing(state, tgid));

	const terminalOptions = generateOptions({
		availableTourIdPropertiesMap,
		allPropertyValues: potentialPropertyValuesMap.TERMINAL,
		availablePropertyValues: availableTerminals,
		pricing,
		getCustomSelectionState: value => ({
			...selectionState,
			TERMINAL: value,
			DESTINATION:
				selectionState.DIRECTION === DIRECTION_OPTIONS.FROM_AIRPORT
					? null
					: selectionState.DESTINATION,
		}),
		selectedDate,
		parseDisplayValue: value =>
			capitalizeFirstLetter(
				value.split('_').join(' ').toLocaleLowerCase(),
			),
	});

	const destinationOptions = generateOptions({
		availableTourIdPropertiesMap,
		allPropertyValues: potentialPropertyValuesMap.DESTINATION,
		availablePropertyValues: availableDestinations,
		pricing,
		getCustomSelectionState: value => ({
			...selectionState,
			DESTINATION: value,
			TERMINAL:
				selectionState.DIRECTION === DIRECTION_OPTIONS.TO_AIRPORT
					? null
					: selectionState.TERMINAL,
		}),
		selectedDate,
	});

	const doesOnlyOneTripTypeExist =
		potentialPropertyValuesMap.TRIP_TYPE.length === 1;

	const doesOnlyOneDirectionExist =
		potentialPropertyValuesMap['DIRECTION'].length === 1 &&
		!potentialPropertyValuesMap.DIRECTION.includes('TO_FROM_AIRPORT'); // 'TO_FROM_AIRPORT' means both directions are available

	const singleTripTypeLabel =
		getTripTypeLabelMap(strings)[
			potentialPropertyValuesMap[
				'TRIP_TYPE'
			][0] as keyof typeof TRIP_TYPE_OPTIONS
		];

	const showRoundTripValidityBanner = shouldShowRoundTripValidityBanner(
		selectionState,
		potentialPropertyValuesMap,
	);

	const setTripType = (newTripType: keyof typeof TRIP_TYPE_OPTIONS) => {
		setSelectionState({ ...selectionState, TRIP_TYPE: newTripType });

		trackEvent({
			eventName: 'Variant Filter Applied',
			'Filter Name': 'Trip Type',
			'Filter Value': capitalizeFirstLetter(
				newTripType.split('_').join(' ').toLocaleLowerCase(),
			),
		});
	};

	const setSelectedDirection = (
		newDirection: 'FROM_AIRPORT' | 'TO_AIRPORT',
	) => {
		setSelectionState({ ...selectionState, DIRECTION: newDirection });
	};

	const oneWayTabButtonRef = useRef<HTMLButtonElement>(null);

	const roundTripTabButtonRef = useRef<HTMLButtonElement>(null);

	const handleOneWayTabClick = () => {
		closeAndOpenAlreadyOpenDropdown(
			isTerminalOptionsOpen,
			isDestinationOptionsOpen,
			setIsTerminalOptionsOpen,
			setIsDestinationOptionsOpen,
		);

		setTripType(TRIP_TYPE_OPTIONS.ONE_WAY);
	};

	const handleRoundTripTabClick = () => {
		closeAndOpenAlreadyOpenDropdown(
			isTerminalOptionsOpen,
			isDestinationOptionsOpen,
			setIsTerminalOptionsOpen,
			setIsDestinationOptionsOpen,
		);

		setTripType(TRIP_TYPE_OPTIONS.ROUND_TRIP);
	};

	const handleSwapClick = (): void => {
		const newDirection =
			selectedDirection === DIRECTION_OPTIONS.FROM_AIRPORT
				? DIRECTION_OPTIONS.TO_AIRPORT
				: DIRECTION_OPTIONS.FROM_AIRPORT;

		setDirection(newDirection);
		setSelectedDirection(newDirection);

		trackEvent({
			eventName: 'Variant Filter Applied',
			'Filter Name': 'Direction',
			'Filter Value': capitalizeFirstLetter(
				newDirection.split('_').join(' ').toLocaleLowerCase(),
			),
		});

		if (!isMobile) return;

		animateSwapLocationFields(LOCATION_FIELD_CLASS);
	};

	const handleTerminalOptionSelect = (option: any) => {
		setSelectionState({ ...selectionState, TERMINAL: option.value });

		const isDestinationSelectionNext =
			potentialPropertyValuesMap.DESTINATION.length > 1 &&
			!selectionState.DESTINATION &&
			selectionState.DIRECTION === DIRECTION_OPTIONS.FROM_AIRPORT;

		if (isDestinationSelectionNext) {
			setTimeout(() => {
				setIsDestinationOptionsOpen(true);
			}, 300);
		}
	};

	const handleDestinationOptionSelect = (option: any) => {
		setSelectionState({ ...selectionState, DESTINATION: option.value });

		const isTerminalSelectionNext =
			potentialPropertyValuesMap.TERMINAL?.length > 1 &&
			!selectionState.TERMINAL &&
			selectionState.DIRECTION === DIRECTION_OPTIONS.TO_AIRPORT;

		if (isTerminalSelectionNext) {
			setTimeout(() => {
				setIsTerminalOptionsOpen(true);
			}, 300);
		}
	};

	return (
		<div className='search-unit-wrapper'>
			<SearchUnitContainer
				$isAnyPopupOpenOnMweb={
					isTerminalOptionsOpen || isDestinationOptionsOpen
				}
			>
				{doesOnlyOneTripTypeExist ? (
					<OneTripTypeText>{singleTripTypeLabel}</OneTripTypeText>
				) : (
					<FlexContainer>
						<TabButton
							$selected={tripType === TRIP_TYPE_OPTIONS.ONE_WAY}
							onClick={handleOneWayTabClick}
							data-qa-marker={`one-way-tab${
								tripType === TRIP_TYPE_OPTIONS.ONE_WAY
									? '-selected'
									: ''
							}`}
							ref={oneWayTabButtonRef}
						>
							<Arrow />
							{strings.SHARED_AIRPORT_TRANSFER.ONE_WAY}
						</TabButton>

						<TabButton
							$selected={
								tripType === TRIP_TYPE_OPTIONS.ROUND_TRIP
							}
							onClick={handleRoundTripTabClick}
							data-qa-marker={
								tripType === TRIP_TYPE_OPTIONS.ROUND_TRIP
									? 'round-trip-tab-selected'
									: 'round-trip-tab'
							}
							ref={roundTripTabButtonRef}
						>
							<ReturnSVG className='return-svg' />
							{strings.SHARED_AIRPORT_TRANSFER.ROUND_TRIP}
						</TabButton>
					</FlexContainer>
				)}

				<InputsWrapper $areTabButtonsHidden={doesOnlyOneTripTypeExist}>
					<BorderedContainer>
						<PickupDropoffLocationField
							type='AIRPORT'
							isOptionSelectionOpen={isTerminalOptionsOpen}
							setIsOptionSelectionOpen={setIsTerminalOptionsOpen}
							className={LOCATION_FIELD_CLASS}
							ignoredClickElementRefs={[
								swapButtonRef,
								oneWayTabButtonRef,
								roundTripTabButtonRef,
							]}
							showNoBorderOnMobile={doesOnlyOneTripTypeExist}
							isMobile={isMobile}
							optionsIcon={
								<Icon
									svg={AirplaneFilled}
									color='semantic.text.grey.3'
								/>
							}
							fieldIcon={<Icon svg={Airplane} />}
							position={
								isMobile ||
								direction === DIRECTION_OPTIONS.FROM_AIRPORT
									? 'first'
									: 'second'
							}
							label={
								direction === DIRECTION_OPTIONS.FROM_AIRPORT
									? {
											withoutValue:
												strings.SHARED_AIRPORT_TRANSFER
													.WHERE_FROM,
											withValue:
												strings.SHARED_AIRPORT_TRANSFER
													.FROM,
									  }
									: {
											withoutValue:
												strings.SHARED_AIRPORT_TRANSFER
													.WHERE_TO,
											withValue:
												strings.SHARED_AIRPORT_TRANSFER
													.TO,
									  }
							}
							displayValue={getTerminalDisplayValue(
								selectionState,
								potentialPropertyValuesMap,
								availableTourIdPropertiesMap,
							)}
							options={terminalOptions}
							selectedOption={
								terminalOptions?.find(
									o => o.value === selectionState.TERMINAL,
								) ?? null
							}
							onOptionSelect={handleTerminalOptionSelect}
							showSingleLocationToastOnDesktop={
								showSingleLocationToastOnDesktop
							}
							animateChevron={
								getFirstLocationFieldToOpen(
									selectionState,
									potentialPropertyValuesMap,
								) === 'TERMINAL'
							}
						/>

						<div className='separator'>
							{doesOnlyOneDirectionExist ? (
								<ArrowInCircleSVG
									className='one-direction-icon'
									data-qa-marker='swap-button-one-direction'
								/>
							) : (
								<SwapButton
									ref={swapButtonRef}
									data-qa-marker='swap-button-both-directions'
									className={
										direction ===
										DIRECTION_OPTIONS.TO_AIRPORT
											? 'reverse'
											: ''
									}
									onClick={handleSwapClick}
								>
									<SwapIcon />
								</SwapButton>
							)}
						</div>

						<PickupDropoffLocationField
							type='DESTINATION'
							isOptionSelectionOpen={isDestinationOptionsOpen}
							setIsOptionSelectionOpen={
								setIsDestinationOptionsOpen
							}
							showSingleLocationToastOnDesktop={
								showSingleLocationToastOnDesktop
							}
							className={LOCATION_FIELD_CLASS}
							ignoredClickElementRefs={[
								swapButtonRef,
								oneWayTabButtonRef,
								roundTripTabButtonRef,
							]}
							showNoBorderOnMobile={doesOnlyOneTripTypeExist}
							isMobile={isMobile}
							fieldIcon={
								<Icon
									svg={Location}
									className='location-field-icon'
								/>
							}
							optionsIcon={
								<Icon
									svg={LocationFilled}
									color='semantic.text.grey.3'
								/>
							}
							position={
								isMobile ||
								direction === DIRECTION_OPTIONS.FROM_AIRPORT
									? 'second'
									: 'first'
							}
							label={
								direction === DIRECTION_OPTIONS.FROM_AIRPORT
									? {
											withoutValue:
												strings.SHARED_AIRPORT_TRANSFER
													.WHERE_TO,
											withValue:
												strings.SHARED_AIRPORT_TRANSFER
													.TO,
									  }
									: {
											withoutValue:
												strings.SHARED_AIRPORT_TRANSFER
													.WHERE_FROM,
											withValue:
												strings.SHARED_AIRPORT_TRANSFER
													.FROM,
									  }
							}
							displayValue={selectionState.DESTINATION ?? ''}
							options={destinationOptions}
							selectedOption={
								destinationOptions?.find(
									o => o.value === selectionState.DESTINATION,
								) ?? null
							}
							onOptionSelect={handleDestinationOptionSelect}
							animateChevron={
								getFirstLocationFieldToOpen(
									selectionState,
									potentialPropertyValuesMap,
								) === 'DESTINATION'
							}
						/>
					</BorderedContainer>
				</InputsWrapper>
			</SearchUnitContainer>

			<RoundTripValidityBanner
				isVisible={showRoundTripValidityBanner}
				tours={pricing?.tours}
			/>
		</div>
	);
}

const updateLocationFieldsOrderOnMweb = (
	selectedDirection: 'FROM_AIRPORT' | 'TO_AIRPORT',
) => {
	const locationFields = Array.from(
		document.querySelectorAll(`.${LOCATION_FIELD_CLASS}`),
	);

	const [locationFieldA, locationFieldB] = locationFields as [
		HTMLElement,
		HTMLElement,
	];

	if (!locationFieldA || !locationFieldB) return;

	locationFieldA.style.order =
		selectedDirection === DIRECTION_OPTIONS.FROM_AIRPORT ? '0' : '2';
	locationFieldB.style.order =
		selectedDirection === DIRECTION_OPTIONS.FROM_AIRPORT ? '2' : '0';
};
