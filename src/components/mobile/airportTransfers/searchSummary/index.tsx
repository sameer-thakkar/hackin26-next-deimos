import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Edit from '@headout/onix/web/ui/stroke/Edit';

import { PAXIcon, TransferIcon } from 'Assets/svg/airportTransfers/search';
import { LocationPinIcon } from 'Assets/svg/bookingPage';

import { getMobileOrdinatedDate } from 'Utils/airportTransfers';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import {
	MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM,
	TIME_FORMAT,
	TIME_FORMAT_DISPLAY,
} from 'Constants/airportTransfers';

import TYPE_LABELS from 'Static/typography/labels';

export const SearchSummary = () => {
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

	const router = useRouter();

	const handleEditClick = () => {
		const { [MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM]: _, ...query } =
			router.query;

		router.push(
			{
				pathname: router.pathname,
				query,
			},
			undefined,
			{
				shallow: true,
			},
		);
	};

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
				onClick={handleEditClick}
				data-qa-marker='edit-search-button'
			>
				<Icon svg={Edit} />
				Edit
			</button>

			<Icon svg={Calendar} />

			<div>{getMobileOrdinatedDate(pickupDate)}</div>

			<Icon svg={Clock} />

			<div>
				{dayjs(pickupTime, TIME_FORMAT).format(TIME_FORMAT_DISPLAY)}
			</div>

			<PAXIcon />

			<div>{`${paxAndLuggage.PASSENGERS} ${
				paxAndLuggage.PASSENGERS > 1
					? strings.PRIVATE_AIRPORT_TRANSFER.GUESTS
					: strings.PRIVATE_AIRPORT_TRANSFER.GUEST
			}`}</div>
		</SearchSummaryContainer>
	);
};

const SearchSummaryContainer = styled.div`
	display: grid;
	grid-template-columns: min-content minmax(0px, 1fr) max-content;
	align-items: center;
	row-gap: 1rem;
	column-gap: 0.5rem;
	padding: 1.5rem;
	background-color: ${COLORS.GRAY.G8};

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	font-size: 0.875rem;
	color: ${COLORS.GRAY.G3};

	.edit {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		grid-row: span 4;
		margin-top: 0.25rem;

		align-self: start;

		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_HEAVY)}
		color: ${COLORS.BRAND_COLORS.PURPS};

		svg {
			width: 0.75rem;
			height: 0.75rem;
		}

		svg path {
			stroke: ${COLORS.BRAND_COLORS.PURPS};
		}
	}

	.flex-container {
		display: flex;
		align-items: center;
		gap: 0.5rem;

		span {
			max-width: 7.5rem;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}

	svg {
		width: 1rem;
		height: 1rem;
	}
	svg path {
		stroke: ${COLORS.GRAY.G3};
		fill: none;
		stroke-width: 1px;
	}
`;
