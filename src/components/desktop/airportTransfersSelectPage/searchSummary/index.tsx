import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import { LongRightArrowSVG } from 'Assets/svg/airportTransfers/productCard';

import { getOrdinatedDate } from 'Utils/airportTransfers/index';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import TYPE_LABELS from 'Static/typography/labels';

export function SearchSummary() {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const { transferType, airportData, locationData, pickupDate } = state;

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

	const pickupDateFormatted = getOrdinatedDate(pickupDate);

	return (
		<SearchResultSummaryContainer>
			<p className='title'>
				{strings.PRIVATE_AIRPORT_TRANSFER.SHOWING_TRANSFERS_FOR}
			</p>

			<div className='route'>
				<span data-qa-marker='source-address'>{sourceAddress}</span>{' '}
				<LongRightArrowSVG />
				<span data-qa-maker='desitnation-address'>
					{destinationAddress}
				</span>
				<span data-qa-marker='date' className='date'>
					{pickupDateFormatted}
				</span>
			</div>
		</SearchResultSummaryContainer>
	);
}

export const SearchResultSummaryContainer = styled.div`
	margin-bottom: 2rem;

	grid-column: span 2;

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_BOOSTER)}
		color: ${COLORS.GRAY.G4};
		text-transform: uppercase;
		margin-bottom: 0.375rem;
	}

	.route {
		display: flex;
		align-items: center;
		gap: 0.75rem;

		span:not(.date) {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
		}

		.date {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
			color: ${COLORS.GRAY.G4};
		}
	}

	svg {
		width: 1.25rem;
	}
`;
