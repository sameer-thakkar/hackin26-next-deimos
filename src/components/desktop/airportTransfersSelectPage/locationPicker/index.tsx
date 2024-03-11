import {
	LocationPickerContainer,
	SwapButton,
} from 'Components/common/airportTransfers/selectPage/styles';
import LoadingDots from 'Components/common/loadingDots';

import {
	AirplaneFilledGray,
	AirplaneOutlineIcon,
	LocationFilledGray,
	LocationIcon,
	SwapIcon,
} from 'Assets/svg/airportTransfers/search';

import { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';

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
	};

	return (
		<LocationPickerContainer $reverse={selectedTab === 'AIRPORT_DROPOFF'}>
			<AirportSearchPicker
				fieldIcon={<AirplaneOutlineIcon />}
				dropdownListIcon={<AirplaneFilledGray />}
				topText={
					selectedTab === 'AIRPORT_PICKUP'
						? 'Where from?'
						: 'Where to?'
				}
				placeholder='Search Airports'
				onChange={onChange}
			/>

			<SwapButton
				className={selectedTab === 'AIRPORT_DROPOFF' ? 'reverse' : ''}
				onClick={handleSwapButtonClick}
				data-qa-maker='swap-button'
			>
				<SwapIcon />
			</SwapButton>

			<LocationSearch
				fieldIcon={<LocationIcon />}
				dropdownListIcon={<LocationFilledGray />}
				topText={
					selectedTab === 'AIRPORT_PICKUP'
						? 'Where to?'
						: 'Where from?'
				}
				placeholder={
					selectedTab === 'AIRPORT_PICKUP'
						? 'Search Destinations'
						: 'Search Pick-ups'
				}
				onChange={onChange}
			/>
		</LocationPickerContainer>
	);
};
