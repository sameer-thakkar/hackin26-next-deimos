import { strings } from '@headout/aqua';

import {
	LocationPickerContainer,
	SwapButton,
} from 'Components/common/airportTransfers/selectPage/styles';

import {
	AirplaneFilledGray,
	AirplaneOutlineIcon,
	LocationFilledGray,
	LocationIcon,
	SwapIcon,
} from 'Assets/svg/airportTransfers/search';

import { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { AirportSearchPicker } from './airportSearchPicker';
import { TLocationPickerProps } from './interface';
import { LocationSearch } from './locationSearch';

export const LocationPicker = ({
	selectedTab,
	setSelectedTab,
	onChange,
}: TLocationPickerProps & {
	onChange: (update?: TAirportTransfersSearchFormStatePartialUpdate) => void;
}) => {
	const handleSwapButtonClick = () => {
		setSelectedTab(
			selectedTab === 'AIRPORT_PICKUP'
				? 'AIRPORT_DROPOFF'
				: 'AIRPORT_PICKUP',
		);

		onChange({
			transferType:
				selectedTab === 'AIRPORT_PICKUP'
					? 'AIRPORT_DROPOFF'
					: 'AIRPORT_PICKUP',
		});

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_ADDED,
			'Field Name': 'Reverse Locations',
		});
	};

	return (
		<LocationPickerContainer $reverse={selectedTab === 'AIRPORT_DROPOFF'}>
			<AirportSearchPicker
				fieldIcon={<AirplaneOutlineIcon />}
				dropdownListIcon={<AirplaneOutlineIcon />}
				topText={
					selectedTab === 'AIRPORT_PICKUP'
						? strings.PRIVATE_AIRPORT_TRANSFER.FROM
						: strings.PRIVATE_AIRPORT_TRANSFER.TO
				}
				placeholder={
					selectedTab === 'AIRPORT_PICKUP'
						? strings.PRIVATE_AIRPORT_TRANSFER.SELECT_PICKUP
						: strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DROPOFF
				}
				onChange={onChange}
				selectedTab={selectedTab}
			/>

			<SwapButton
				className={selectedTab === 'AIRPORT_DROPOFF' ? 'reverse' : ''}
				onClick={handleSwapButtonClick}
				data-qa-maker='swap-button'
			>
				<SwapIcon />
			</SwapButton>

			<LocationSearch
				fieldIcon={<LocationIcon className='location-icon-svg' />}
				dropdownListIcon={<LocationFilledGray />}
				topText={
					selectedTab === 'AIRPORT_PICKUP'
						? strings.PRIVATE_AIRPORT_TRANSFER.TO
						: strings.PRIVATE_AIRPORT_TRANSFER.FROM
				}
				placeholder={
					selectedTab === 'AIRPORT_PICKUP'
						? strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DROPOFF
						: strings.PRIVATE_AIRPORT_TRANSFER.SELECT_PICKUP
				}
				onChange={onChange}
				selectedTab={selectedTab}
			/>
		</LocationPickerContainer>
	);
};
