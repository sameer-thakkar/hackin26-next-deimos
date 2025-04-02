import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import LocationFilled from '@headout/onix/web/ui/fill/LocationFilled';
import Airplane from '@headout/onix/web/ui/stroke/Airplane';
import Location from '@headout/onix/web/ui/stroke/Location';

import {
	LocationPickerContainer,
	SwapButton,
} from 'Components/common/airportTransfers/selectPage/styles';

import { SwapIcon } from 'Assets/svg/airportTransfers/search';

import type { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { AirportSearchPicker } from './airportSearchPicker';
import type { TLocationPickerProps } from './interface';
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
				fieldIcon={<Icon svg={Airplane} />}
				dropdownListIcon={<Icon svg={Airplane} />}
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
				fieldIcon={
					<Icon svg={Location} className='location-icon-svg' />
				}
				dropdownListIcon={<Icon svg={LocationFilled} />}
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
