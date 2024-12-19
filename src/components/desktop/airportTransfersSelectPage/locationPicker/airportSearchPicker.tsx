import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { BrandLoader } from 'Components/common/brandLoader';
import LoadingDots from 'Components/common/loadingDots';

import { useAirportsList } from 'Hooks/privateAirportTransfers/useAirportsList';
import type { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { trackEvent } from 'Utils/analytics';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import {
	DropdownContainer,
	IconWrapper,
	LocationSearchWrapper,
	Option,
	OptionTextWrapper,
	StyledInput,
	TopText,
} from './style';

export type TLocationSearchProps = {
	fieldIcon: ReactNode;
	dropdownListIcon: ReactNode;
	topText: string;
	placeholder: string;
	selectedTab: 'AIRPORT_DROPOFF' | 'AIRPORT_PICKUP';
	onChange?: (update: TAirportTransfersSearchFormStatePartialUpdate) => void;
};

export function AirportSearchPicker({
	fieldIcon,
	dropdownListIcon,
	topText,
	placeholder,
	selectedTab,
}: TLocationSearchProps) {
	const airportData = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState['airportData']
	>(state => state.airportTransfersBookingDataStore.airportData);

	const [showDropdown, setShowDropdown] = useState(false);

	const [isRefreshing, setIsRefreshing] = useState(false);

	const { cityName, country, isLoading, airports } = useAirportsList();

	const [inputValue, setInputValue] = useState(airportData.airportName ?? '');

	useEffect(() => {
		if (!airportData.airportName) return;
		setInputValue(airportData.airportName);
	}, [airportData.airportName]);

	const locationDropdownRef = useRef(null);

	useCaptureClickOutside(locationDropdownRef, () => setShowDropdown(false));

	const router = useRouter();

	const tourGroupId = router.query.id as string;

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setInputValue(e.target.value);
	};

	const handleFieldClick = () => {
		setShowDropdown(!showDropdown);

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name':
				selectedTab === 'AIRPORT_PICKUP'
					? 'Pickup location'
					: 'Dropoff location',
		});
	};

	const handleOptionClick = async (
		value: TAirportTransfersSearchFormState['airportData'],
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_ADDED,
			'Field Name':
				selectedTab === 'AIRPORT_PICKUP'
					? 'Pickup location'
					: 'Dropoff location',
			'Field Value': value.airportName,
		});

		// TGID is changed, redirect to the new TGID
		if (parseInt(tourGroupId) !== value.tourGroupId) {
			setIsRefreshing(true);
			const queryParams = new URLSearchParams(window.location.search);

			window.location.assign(
				window.origin +
					`/book/${value.tourGroupId}/select?` +
					queryParams.toString(),
			);
		}

		setInputValue(value.airportName);
		setShowDropdown(false);
	};

	const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
		if (!e.target.value) {
			setInputValue(airportData.airportName);
		}
	};

	if (isRefreshing) return <BrandLoader isLoading />;

	return (
		<LocationSearchWrapper ref={locationDropdownRef} className='field'>
			<IconWrapper>{fieldIcon}</IconWrapper>

			<TopText $shouldDim={!!inputValue}>{topText}</TopText>

			<StyledInput
				aria-autocomplete='list'
				aria-haspopup='listbox'
				placeholder={placeholder}
				onClick={handleFieldClick}
				onChange={handleInputChange}
				value={inputValue}
				onBlur={handleInputBlur}
				readOnly={true}
				data-qa-marker='airport-select-input'
			/>

			{showDropdown && isLoading && (
				<DropdownContainer>
					<LoadingDots />
				</DropdownContainer>
			)}

			{showDropdown && airports.length ? (
				<DropdownContainer data-qa-marker='airport-list-dropdown'>
					{airports.map(({ iataCode, name, tourGroupId }) => (
						<Option
							data-qa-marker='airport-list-option'
							key={iataCode}
							onClick={() =>
								handleOptionClick({
									airportName: name,
									iataCode: iataCode,
									tourGroupId: tourGroupId,
								})
							}
						>
							{dropdownListIcon}

							<OptionTextWrapper>
								<p className='option-title'>
									{name} ({iataCode})
								</p>

								<span className='option-subtitle'>
									Airport in {cityName}, {country}
								</span>
							</OptionTextWrapper>
						</Option>
					))}
				</DropdownContainer>
			) : null}
		</LocationSearchWrapper>
	);
}
