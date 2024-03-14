import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';

import { SwapButton } from 'Components/common/airportTransfers/selectPage/styles';

import {
	AirplaneFilledGray,
	AirplaneOutlineIcon,
	LocationFilledGray,
	LocationIcon,
	SwapIcon,
} from 'Assets/svg/airportTransfers/search';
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

import { TSearchUnitProps } from './interface';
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
	getTerminalDisplayValue,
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
	sectionRef,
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

	const isFirstTapOnRoundTripTab = useRef(true);

	const handleRoundTripTabClick = () => {
		closeAndOpenAlreadyOpenDropdown(
			isTerminalOptionsOpen,
			isDestinationOptionsOpen,
			setIsTerminalOptionsOpen,
			setIsDestinationOptionsOpen,
		);

		const showRoundTripValidityBanner = shouldShowRoundTripValidityBanner(
			{
				...selectionState,
				TRIP_TYPE: TRIP_TYPE_OPTIONS.ROUND_TRIP,
			},
			potentialPropertyValuesMap,
		);

		if (isFirstTapOnRoundTripTab.current && showRoundTripValidityBanner) {
			isFirstTapOnRoundTripTab.current = false;

			const sectionTop = sectionRef.current?.getBoundingClientRect()?.top;

			// scroll only if its not already at the top of the section

			if (sectionTop && sectionTop > 100) {
				setTimeout(
					() => {
						window.scrollTo({
							top: sectionTop - 80,
							behavior: 'smooth',
						});
					},
					isMobile ? 500 : 650,
				);
			}
		}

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

		if (
			potentialPropertyValuesMap.DESTINATION.length > 1 &&
			!selectionState.DESTINATION &&
			selectionState.DIRECTION === DIRECTION_OPTIONS.FROM_AIRPORT
		) {
			setTimeout(() => {
				setIsDestinationOptionsOpen(true);
			}, 300);
		}
	};

	const handleDestinationOptionSelect = (option: any) => {
		setSelectionState({ ...selectionState, DESTINATION: option.value });

		if (
			potentialPropertyValuesMap.TERMINAL?.length > 1 &&
			!selectionState.TERMINAL &&
			selectionState.DIRECTION === DIRECTION_OPTIONS.TO_AIRPORT
		) {
			setTimeout(() => {
				setIsTerminalOptionsOpen(true);
			}, 300);
		}
	};

	return (
		<div>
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
							data-qa-marker='one-way-tab'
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
							data-qa-marker='round-trip-tab'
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
							optionsIcon={<AirplaneFilledGray />}
							fieldIcon={
								<AirplaneOutlineIcon className='airplane-outline' />
							}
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
							)}
							options={terminalOptions}
							selectedOption={
								terminalOptions?.find(
									o => o.value === selectionState.TERMINAL,
								) ?? null
							}
							onOptionSelect={handleTerminalOptionSelect}
							mwebDrawerHeadingLabel={
								direction !== DIRECTION_OPTIONS.FROM_AIRPORT
									? strings.SHARED_AIRPORT_TRANSFER.WHERE_TO
									: strings.SHARED_AIRPORT_TRANSFER.WHERE_FROM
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
							isOptionSelectionOpen={isDestinationOptionsOpen}
							setIsOptionSelectionOpen={
								setIsDestinationOptionsOpen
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
								<LocationIcon className='location-field-icon' />
							}
							optionsIcon={<LocationFilledGray />}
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
							mwebDrawerHeadingLabel={
								direction === DIRECTION_OPTIONS.FROM_AIRPORT
									? strings.SHARED_AIRPORT_TRANSFER.WHERE_TO
									: strings.SHARED_AIRPORT_TRANSFER.WHERE_FROM
							}
							displayValue={selectionState.DESTINATION ?? ''}
							options={destinationOptions}
							selectedOption={
								destinationOptions?.find(
									o => o.value === selectionState.DESTINATION,
								) ?? null
							}
							onOptionSelect={handleDestinationOptionSelect}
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

const getTripTypeLabelMap = (strings: Record<string, any>) => ({
	ONE_WAY: strings.SHARED_AIRPORT_TRANSFER.ONE_WAY_TRANSFER,
	ROUND_TRIP: strings.SHARED_AIRPORT_TRANSFER.ROUND_TRIP_TRANSFER,
});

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
