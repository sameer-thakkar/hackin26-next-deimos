import { useRef, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import type { Dispatch } from 'redux';
import { getGeocode, getLatLng } from 'use-places-autocomplete';

import LoadingDots from 'Components/common/loadingDots';

import { useGooglePlacesSearch } from 'Hooks/privateAirportTransfers/useGooglePlacesSearch';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { pushStateToQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';
import { log } from 'Utils/logUtils';

import type { TAirportTransfersSearchActions } from 'Actions/airportTransferSearch';
import {
	setCurrentFormStep,
	setLocationData,
} from 'Actions/airportTransferSearch';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import type { TLocationSearchProps } from './airportSearchPicker';
import {
	DropdownContainer,
	IconWrapper,
	LocationSearchWrapper,
	Option,
	OptionTextWrapper,
	StyledInput,
	TopText,
} from './style';

export function LocationSearch({
	fieldIcon,
	dropdownListIcon,
	topText,
	placeholder,
	selectedTab,
	onChange,
}: TLocationSearchProps) {
	const [showDropdown, setShowDropdown] = useState(false);

	const addressText = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState['locationData']['addressText']
	>(state => state.airportTransfersBookingDataStore.locationData.addressText);

	const [inputValue, setInputValue] = useState(addressText);

	const { query, setQuery, clearSuggestions, suggestionsData, isLoading } =
		useGooglePlacesSearch();

	const suggestions = suggestionsData?.map(
		({ structured_formatting, description }) => ({
			label: structured_formatting.main_text,
			subLabel: structured_formatting.secondary_text,
			value: {
				addressText: description,
			},
		}),
	);

	const dispatch = useDispatch<Dispatch<TAirportTransfersSearchActions>>();

	const handleSelect = (addressText: string) => {
		setQuery(addressText, false);
		clearSuggestions();

		getGeocode({ address: addressText })
			.then(results => {
				const { lat, lng } = getLatLng(results[0]);

				const locationData = {
					addressText,
					lat,
					long: lng,
				};

				dispatch(setLocationData(locationData));

				pushStateToQuery({
					locationData,
				});

				// Triggers search
				onChange?.({
					locationData,
				});

				trackEvent({
					eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_ADDED,
					'Field Name':
						selectedTab === 'AIRPORT_PICKUP'
							? 'Dropoff location'
							: 'Pickup location',
					'Field Value': addressText,
				});

				dispatch(setCurrentFormStep('pickupDate'));
			})
			.catch(e => log('Geocode request failed', e));
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setInputValue(e.target.value);
		setQuery(e.target.value);
	};

	const handleFieldClick = () => {
		setShowDropdown(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name':
				selectedTab === 'AIRPORT_PICKUP'
					? 'Dropoff location'
					: 'Pickup location',
		});
	};

	const ref = useRef(null);

	useCaptureClickOutside(ref, () => setShowDropdown(false));

	const handleBlur = () => {
		if (!query && !inputValue && addressText) {
			dispatch(setLocationData({ addressText, lat: 0, long: 0 }));
		}
	};

	return (
		<LocationSearchWrapper ref={ref} className='field'>
			<IconWrapper>{fieldIcon}</IconWrapper>

			<TopText $shouldDim={!!query.trim() || !!inputValue}>
				{topText}
			</TopText>

			<StyledInput
				aria-autocomplete='list'
				aria-haspopup='listbox'
				placeholder={placeholder}
				onClick={handleFieldClick}
				onChange={handleInputChange}
				value={query || inputValue}
				data-qa-marker='location-search-input'
				onBlur={handleBlur}
				$isSpacedOut
			/>

			{showDropdown && isLoading && (
				<DropdownContainer>
					<LoadingDots />
				</DropdownContainer>
			)}

			{showDropdown && suggestions.length ? (
				<DropdownContainer data-qa-marker='location-search-container'>
					<div className='scroll-container'>
						{suggestions.map(({ label, subLabel, value }) => (
							<Option
								key={label}
								onClick={() => handleSelect(value.addressText)}
								data-qa-marker='location-search-option'
								$isSpacedOut
							>
								{dropdownListIcon}

								<OptionTextWrapper>
									<p className='option-title'>{label}</p>

									<span className='option-subtitle'>
										{subLabel}
									</span>
								</OptionTextWrapper>
							</Option>
						))}
					</div>
				</DropdownContainer>
			) : null}
		</LocationSearchWrapper>
	);
}
