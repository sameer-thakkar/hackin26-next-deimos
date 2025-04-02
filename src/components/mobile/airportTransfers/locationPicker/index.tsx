import type { Dispatch } from 'react';
import { useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { getGeocode, getLatLng } from 'use-places-autocomplete';

import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import Airplane from '@headout/onix/web/ui/stroke/Airplane';
import Location from '@headout/onix/web/ui/stroke/Location';

import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import { SwapButton } from 'Components/common/airportTransfers/selectPage/styles';
import Conditional from 'Components/common/conditional';
import LoadingDots from 'Components/common/loadingDots';
import type { TLocationPickerProps } from 'Components/desktop/airportTransfersSelectPage/locationPicker/interface';

import { NoResultsCarSVG } from 'Assets/svg/airportTransfers/noResultsSVG';
import { SwapIcon } from 'Assets/svg/airportTransfers/search';
import { LocationPinIcon } from 'Assets/svg/bookingPage';

import { useAirportsList } from 'Hooks/privateAirportTransfers/useAirportsList';
import { useGooglePlacesSearch } from 'Hooks/privateAirportTransfers/useGooglePlacesSearch';
import { pushStateToQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';
import { log } from 'Utils/logUtils';

import type { TAirportTransfersSearchActions } from 'Actions/airportTransferSearch';
import {
	searchFormNextStep,
	searchFormPrevStep,
	setAirportData,
	setCurrentFormStep,
	setLocationData,
} from 'Actions/airportTransferSearch';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

import { BottomSheetNavigation } from '../bottomSheetNavigation';
import { Field } from '../field';

import type { TSearchAndSelectOptionBottomSheet } from './searchAndSelectOptionBottomSheet';
import { SearchAndSelectOptionBottomSheet } from './searchAndSelectOptionBottomSheet';
import { StyledLocationPickerContainer } from './styles';

export const LocationPickerMobile = ({
	selectedTab,
	setSelectedTab,
}: TLocationPickerProps) => {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const isAirportSearchOpen =
		(state.currentFormStep === 'sourceAddress' &&
			state.transferType === 'AIRPORT_PICKUP') ||
		(state.currentFormStep === 'destinationAddress' &&
			state.transferType === 'AIRPORT_DROPOFF');

	const isLocationSearchOpen =
		(state.currentFormStep === 'destinationAddress' &&
			state.transferType === 'AIRPORT_PICKUP') ||
		(state.currentFormStep === 'sourceAddress' &&
			state.transferType === 'AIRPORT_DROPOFF');

	const { airportData, locationData } = state;

	const dispatch = useDispatch<Dispatch<TAirportTransfersSearchActions>>();

	useEffect(() => {
		if (isAirportSearchOpen) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type':
					selectedTab === 'AIRPORT_PICKUP'
						? 'Pickup location'
						: 'Dropoff location',
			});
		}
	}, [isAirportSearchOpen]);

	useEffect(() => {
		if (isLocationSearchOpen) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type':
					selectedTab === 'AIRPORT_PICKUP'
						? 'Dropoff location'
						: 'Pickup location',
			});
		}
	}, [isLocationSearchOpen]);

	function handleAirportFieldClick(): void {
		if (selectedTab === 'AIRPORT_PICKUP') {
			dispatch(setCurrentFormStep('sourceAddress'));
		} else {
			dispatch(setCurrentFormStep('destinationAddress'));
		}

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name':
				selectedTab === 'AIRPORT_PICKUP'
					? 'Pickup location'
					: 'Dropoff location',
		});
	}

	function handleLocationFieldClick(): void {
		if (selectedTab === 'AIRPORT_PICKUP') {
			dispatch(setCurrentFormStep('destinationAddress'));
		} else {
			dispatch(setCurrentFormStep('sourceAddress'));
		}

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name':
				selectedTab === 'AIRPORT_PICKUP'
					? 'Dropoff location'
					: 'Pickup location',
		});
	}

	function handleBackClick(): void {
		dispatch(searchFormPrevStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Back',
			'Drawer Type':
				selectedTab === 'AIRPORT_PICKUP'
					? isAirportSearchOpen
						? 'Pickup location'
						: 'Dropoff location'
					: isAirportSearchOpen
					? 'Dropoff location'
					: 'Pickup location',
		});
	}

	function handleNextClick(): void {
		dispatch(searchFormNextStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Next',
			'Drawer Type':
				selectedTab === 'AIRPORT_PICKUP'
					? isAirportSearchOpen
						? 'Pickup location'
						: 'Dropoff location'
					: isAirportSearchOpen
					? 'Dropoff location'
					: 'Pickup location',
		});
	}

	function isNextDisabled() {
		if (isAirportSearchOpen) {
			return !airportData.airportName || !airportData.iataCode;
		}

		if (isLocationSearchOpen) {
			return !locationData.addressText;
		}

		return true;
	}

	function handleSwapButtonClick(): void {
		setSelectedTab(
			selectedTab === 'AIRPORT_PICKUP'
				? 'AIRPORT_DROPOFF'
				: 'AIRPORT_PICKUP',
		);

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_ADDED,
			'Field Name': 'Reverse Locations',
		});
	}

	async function onSelectAirport(
		value: TAirportTransfersSearchFormState['airportData'],
	) {
		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_ADDED,
			'Field Name':
				selectedTab === 'AIRPORT_PICKUP'
					? 'Pickup location'
					: 'Dropoff location',
			'Field Value': value.airportName,
		});

		if (value.tourGroupId !== airportData.tourGroupId) {
			const queryParams = new URLSearchParams(window.location.search);

			window.location.assign(
				window.origin +
					`/book/${value.tourGroupId}/select?` +
					queryParams.toString(),
			);
		}
		dispatch(setAirportData(value));
	}

	function onBottomSheetClose() {
		dispatch(setCurrentFormStep(null));
	}

	const topLabelConfig = {
		AIRPORT_PICKUP: {
			firstInputTopLabel: strings.SHARED_AIRPORT_TRANSFER.FROM,
			secondInputTopLabel: strings.SHARED_AIRPORT_TRANSFER.TO,
		},
		AIRPORT_DROPOFF: {
			firstInputTopLabel: strings.SHARED_AIRPORT_TRANSFER.TO,
			secondInputTopLabel: strings.SHARED_AIRPORT_TRANSFER.FROM,
		},
	};

	const placeholderConfig = {
		AIRPORT_PICKUP: {
			firstInputPlaceholder:
				strings.PRIVATE_AIRPORT_TRANSFER.SELECT_PICKUP,
			secondInputPlaceholder:
				strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DROPOFF,
		},
		AIRPORT_DROPOFF: {
			firstInputPlaceholder:
				strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DROPOFF,
			secondInputPlaceholder:
				strings.PRIVATE_AIRPORT_TRANSFER.SELECT_PICKUP,
		},
	};

	const { firstInputPlaceholder, secondInputPlaceholder } =
		placeholderConfig[selectedTab];

	const { firstInputTopLabel, secondInputTopLabel } =
		topLabelConfig[selectedTab];

	return (
		<StyledLocationPickerContainer
			$reverse={selectedTab === 'AIRPORT_DROPOFF'}
		>
			<Field
				icon={<Icon svg={Airplane} />}
				placeholder={
					airportData.airportName
						? firstInputTopLabel
						: firstInputPlaceholder
				}
				value={airportData.airportName}
				onClick={handleAirportFieldClick}
				qaMarker='input-Pick-up location'
				readOnly
			/>

			<Conditional if={isAirportSearchOpen}>
				<SelectAirport
					heading={firstInputPlaceholder}
					onCloseSheet={onBottomSheetClose}
					selectedOption={airportData}
					onOptionSelect={onSelectAirport}
					listIcon={<Icon svg={Airplane} />}
					navigation={
						<BottomSheetNavigation
							handleBackClick={handleBackClick}
							handleNextClick={handleNextClick}
							isNextDisabled={isNextDisabled()}
							currentStepNumber={
								selectedTab === 'AIRPORT_PICKUP' ? 0 : 1
							}
						/>
					}
				/>
			</Conditional>

			<SwapButton
				className={selectedTab === 'AIRPORT_DROPOFF' ? 'reverse' : ''}
				onClick={handleSwapButtonClick}
				data-qa-maker='swap-button'
			>
				<SwapIcon />
			</SwapButton>

			<Conditional if={isLocationSearchOpen}>
				<SearchAndSelectLocation
					heading={secondInputPlaceholder}
					listIcon={<LocationPinIcon />}
					onCloseSheet={onBottomSheetClose}
					selectedOption={locationData.addressText}
					selectedTab={selectedTab}
					navigation={
						<BottomSheetNavigation
							handleBackClick={handleBackClick}
							handleNextClick={handleNextClick}
							isNextDisabled={isNextDisabled()}
							currentStepNumber={
								selectedTab === 'AIRPORT_PICKUP' ? 1 : 0
							}
						/>
					}
				/>
			</Conditional>

			<Field
				readOnly
				icon={<Icon svg={Location} className='location-icon-svg' />}
				placeholder={
					locationData.addressText
						? secondInputTopLabel
						: secondInputPlaceholder
				}
				value={locationData?.addressText}
				onClick={handleLocationFieldClick}
				qaMarker='input-Dropoff location'
			/>
		</StyledLocationPickerContainer>
	);
};

const SelectAirport = (
	props: Omit<
		TSearchAndSelectOptionBottomSheet<
			TAirportTransfersSearchFormState['airportData']
		>,
		'options'
	>,
) => {
	const { cityName, country, airports } = useAirportsList();

	const airportOptions = airports?.map(({ name, iataCode, tourGroupId }) => ({
		label: name,
		subLabel: `Airport in ${cityName}, ${country}`,
		value: {
			iataCode,
			airportName: name,
			tourGroupId: tourGroupId,
		},
	}));

	return (
		<>
			<SearchAndSelectOptionBottomSheet
				options={airportOptions}
				{...props}
			/>
		</>
	);
};

const SearchAndSelectLocation = (
	props: Omit<
		TSearchAndSelectOptionBottomSheet<
			TAirportTransfersSearchFormState['locationData']['addressText']
		>,
		'options' | 'onOptionSelect'
	>,
) => {
	const { query, setQuery, suggestionsData, isLoading, hasNoResults } =
		useGooglePlacesSearch();

	const options = suggestionsData?.map(
		({ structured_formatting, description }) => ({
			label: structured_formatting.main_text,
			subLabel: structured_formatting.secondary_text,
			value: description,
		}),
	);

	useEffect(() => {
		if (props.selectedOption) {
			setQuery(props.selectedOption, false);
		}
	}, []);

	const dispatch = useDispatch<Dispatch<TAirportTransfersSearchActions>>();

	const handleOptionSelect = (addressText: string) => {
		dispatch(
			setLocationData({
				addressText,
			}),
		);
		setQuery(addressText, false);
		getGeocode({ address: addressText })
			.then(results => {
				const { lat, lng } = getLatLng(results[0]);

				const locationData = {
					addressText,
					lat: lat,
					long: lng,
				};

				dispatch(setLocationData(locationData));

				dispatch(searchFormNextStep());

				pushStateToQuery({
					locationData,
				});

				trackEvent({
					eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_ADDED,
					'Field Name':
						props.selectedTab === 'AIRPORT_PICKUP'
							? 'Dropoff location'
							: 'Pickup location',
					'Field Value': addressText,
				});
			})
			.catch(e => log('Geocode request failed', e));
	};

	return (
		<>
			<SearchAndSelectOptionBottomSheet
				options={options}
				query={query}
				onQueryChange={setQuery}
				onOptionSelect={handleOptionSelect}
				{...props}
				noResults={
					hasNoResults ? (
						<NoResults
							title='No results found'
							description='We could not find results for your search.'
							image={<NoResultsCarSVG />}
						/>
					) : null
				}
				loading={isLoading ? <LoadingDots /> : null}
			/>
		</>
	);
};
