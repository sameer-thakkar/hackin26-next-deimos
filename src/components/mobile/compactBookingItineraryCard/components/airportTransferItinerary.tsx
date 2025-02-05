import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { formatData } from 'Components/desktop/bookingItineraryCard/components/airportTransferSelectionInfo';

import { CircleSVGGrey } from 'Assets/svg/airportTransfers/checkoutPage';
import { Location } from 'Assets/svg/airportTransfers/search';
import { CalendarSmall } from 'Assets/svg/checkout/Calendar';
import { Users } from 'Assets/svg/checkout/users';

import { useSyncStateToRoute } from 'Hooks/privateAirportTransfers/useSyncStateToRoute';
import { formatUsingDayJS, localDateTimetoJSDate } from 'Utils/dateUtils';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import {
	CHECKOUT_DATE_TIME_DELIMITER,
	DAY_MONTH_DATE_YEAR_FORMAT,
} from 'Constants/constants';

import { RowLayout, Text } from './style';

const SVGContainer = styled.div`
	min-height: 1rem;
	min-width: 1rem;
	position: relative;

	& > svg {
		position: absolute;
	}
`;

export const AirportTransferItinerary = () => {
	const airportTransferState = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState
	>(state => state.airportTransfersBookingDataStore);

	const {
		pickupDate,
		pickupTime,
		paxAndLuggage,
		airportData,
		locationData,
		transferType,
	} = airportTransferState;

	const { from, to, paxSelectionText } = formatData({
		date: pickupDate,
		time: pickupTime,
		airportData,
		locationData,
		paxAndLuggage,
		transferType,
	});

	const dateTime = localDateTimetoJSDate(pickupDate, pickupTime);
	const date = formatUsingDayJS(dateTime, DAY_MONTH_DATE_YEAR_FORMAT);
	const time = formatUsingDayJS(dateTime, 'LT');
	const slotDescription = `${date} ${CHECKOUT_DATE_TIME_DELIMITER} ${time}`;

	useSyncStateToRoute(airportTransferState);

	return (
		<>
			<RowLayout>
				<CalendarSmall aria-label='date and time' />
				<Text>{slotDescription}</Text>
			</RowLayout>
			<RowLayout>
				<Users aria-label='user & luggage selection' />
				<Text>{paxSelectionText}</Text>
			</RowLayout>
			<RowLayout>
				<SVGContainer>
					<CircleSVGGrey aria-label='travelling from' />
				</SVGContainer>
				<Text $allowOverflow>{from}</Text>
			</RowLayout>
			<RowLayout>
				<SVGContainer>
					<Location aria-label='travelling to' />
				</SVGContainer>
				<Text $allowOverflow>{to}</Text>
			</RowLayout>
		</>
	);
};
