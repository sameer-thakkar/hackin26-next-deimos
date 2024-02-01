import { RootStateOrAny, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import {
	ClockSVGMobile,
	PAXIcon,
	PurpleEditPenSVG,
	TransferIcon,
} from 'Assets/svg/airportTransfers/search';
import { LocationPinIcon } from 'Assets/svg/bookingPage';
import { CalendarIconMin } from 'Assets/svg/checkout';

import { getMobileOrdinatedDate } from 'Utils/airportTransfers';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { TIME_FORMAT, TIME_FORMAT_DISPLAY } from 'Constants/airportTransfers';

import TYPE_LABELS from 'Static/typography/labels';

export const SearchSummary = ({
	setShowResultsScreen,
}: {
	setShowResultsScreen: (show: boolean) => void;
}) => {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const {
		transferType,
		airportData,
		locationData,
		pickupDate,
		pickupTime,
		paxAndLuggage,
	} = state;

	const addressConfig = {
		AIRPORT_PICKUP: {
			sourceAddress: airportData.airportName,
			destinationAddress: locationData.addressText,
		},
		AIRPORT_DROPOFF: {
			sourceAddress: locationData.addressText,
			destinationAddress: airportData.airportName,
		},
	};

	const { sourceAddress, destinationAddress } = addressConfig[transferType];

	return (
		<SearchSummaryContainer data-qa-marker='search-summary'>
			<LocationPinIcon />

			<div className='flex-container'>
				<span data-qa-marker='search-summary'>{sourceAddress}</span>

				<TransferIcon />

				<span>{destinationAddress}</span>
			</div>

			<button
				className='edit'
				onClick={() => setShowResultsScreen(false)}
				data-qa-marker='edit-search-button'
			>
				<PurpleEditPenSVG />
				Edit
			</button>

			<CalendarIconMin />

			<div>{getMobileOrdinatedDate(pickupDate)}</div>

			<ClockSVGMobile />

			<div>
				{dayjs(pickupTime, TIME_FORMAT).format(TIME_FORMAT_DISPLAY)}
			</div>

			<PAXIcon />

			<div>{`${paxAndLuggage.PASSENGERS} Adult${
				paxAndLuggage.PASSENGERS > 1 ? 's' : ''
			}, ${paxAndLuggage.LUGGAGE} Luggage piece${
				paxAndLuggage.LUGGAGE > 1 ? 's' : ''
			}
			`}</div>
		</SearchSummaryContainer>
	);
};

const SearchSummaryContainer = styled.div`
	display: grid;
	grid-template-columns: min-content minmax(0px, 1fr) max-content;
	align-items: center;
	row-gap: 1.6rem;
	column-gap: 0.8rem;
	padding: 2.4rem;
	background-color: ${COLORS.GRAY.G8};

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	font-size: 1.4rem;
	color: ${COLORS.GRAY.G3};

	.edit {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		grid-row: span 4;

		align-self: start;

		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_HEAVY)}
		color: ${COLORS.BRAND_COLORS.PURPS};

		svg {
			width: 1.2rem;
			height: 1.2rem;
		}

		svg path {
			stroke: ${COLORS.BRAND_COLORS.PURPS};
		}
	}

	.flex-container {
		display: flex;
		align-items: center;
		gap: 0.8rem;

		span {
			max-width: 12rem;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}

	svg {
		width: 1.6rem;
		height: 1.6rem;
	}
	svg path {
		stroke: ${COLORS.GRAY.G3};
		fill: none;
		stroke-width: 1px;
	}
`;
