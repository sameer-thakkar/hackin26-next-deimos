import { useEffect, useState } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import { notify } from 'Components/common/notify';

import { CircleSVG } from 'Assets/svg/airportTransfers/checkoutPage';
import { LocationIcon } from 'Assets/svg/airportTransfers/search';
import { UserIcon } from 'Assets/svg/bookingPage';
import { Calendar } from 'Assets/svg/checkout/Calendar';
import { Edit } from 'Assets/svg/checkout/Edit';

import { useSyncStateToRoute } from 'Hooks/airportTransfers/useSyncStateToRoute';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const AirportTransferSelectionInfo = () => {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const {
		pickupDate,
		pickupTime,
		paxAndLuggage,
		airportData,
		locationData,
		transferType,
	} = state;

	const { dateTimeString, from, to, paxSelectionText } = formatData({
		date: pickupDate,
		time: pickupTime,
		airportData,
		locationData,
		paxAndLuggage,
		transferType,
	});

	const router = useRouter();

	const productId = router.query.id as string;
	const lang = (router.query.lang as string) ?? 'en';

	const quoteId = router.query.airportTransferQuoteId;

	const handleEdit = () => {
		bookingFlowPush({
			id: productId,
			lang,
			stage: BOOKING_FLOW_STAGE.SELECT,
		});
	};

	const [vehicleCategory, setVehicleCategory] = useState('');

	useEffect(() => {
		if (!quoteId || vehicleCategory) {
			return;
		}

		const url = `${getApiBaseUrl()}/api/v1/airport-transfers/quote/${quoteId}`;

		fetch(url)
			.then(r => r.json())
			.then(data => {
				if (data.error) {
					notify.show(
						data.error.localisedMessage || data.error.message,
						'error',
					);

					handleEdit();

					return;
				}
				setVehicleCategory(data.quotes[0]?.vehicle?.vehicleCategory);
			})
			.catch((error: { localisedMessage: string; message: string }) => {
				notify.show(error.localisedMessage || error.message, 'error');

				handleEdit();
			});
	}, [quoteId, vehicleCategory]);

	useSyncStateToRoute(state);

	const vehicleName = capitalizeFirstLetter(
		vehicleCategory?.split('_').join(' '),
	);

	return (
		<StyledContainer>
			<StyledVehicleName> {vehicleName}</StyledVehicleName>

			<InfoRow
				icon={<Calendar aria-label='date and time' />}
				text={dateTimeString}
				onEditClick={handleEdit}
				type='date and time'
			/>
			<InfoRow
				icon={<CircleSVG />}
				text={from}
				onEditClick={handleEdit}
				type='from location'
			/>
			<DashedLine />
			<InfoRow
				icon={<LocationIcon className='location-icon' />}
				text={to}
				onEditClick={handleEdit}
				type='to location'
			/>

			<InfoRow
				icon={<Calendar aria-label='date and time' />}
				text={dateTimeString}
				onEditClick={handleEdit}
				type='date and time'
			/>
			<InfoRow
				icon={<UserIcon />}
				text={paxSelectionText}
				onEditClick={handleEdit}
				type='pax and luggage'
			/>
		</StyledContainer>
	);
};

const StyledVehicleName = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}

	margin-bottom: 0.4rem;
`;

const InfoRow = ({
	icon,
	text,
	onEditClick,
	type,
}: {
	icon: React.ReactNode;
	text: string;
	onEditClick: () => void;
	type: string;
}) => {
	return (
		<StyledRowContainer>
			{icon}
			<span>{text}</span>

			<EditLink
				onClick={onEditClick}
				data-qa-marker={`edit-button-${type}`}
			>
				<Edit aria-label={`edit ${type}`} />
			</EditLink>
		</StyledRowContainer>
	);
};

const DashedLine = styled.div`
	position: absolute;

	height: 1.8rem;
	border: 1px dashed ${COLORS.GRAY.G4};

	top: 36%;
	left: 2.4rem;

	@media (max-width: 768px) {
		height: 1.7rem;
		top: 55%;
	}
`;

const StyledContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.2rem;

	padding: 0 1.6rem;
	margin-bottom: 1.6rem;

	position: relative;

	@media (max-width: 768px) {
		margin-top: 1.6rem;
	}
`;

const StyledRowContainer = styled.div`
	display: grid;
	grid-template-columns: 2rem 1fr 2rem;
	gap: 0.8rem;
	align-items: center;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${COLORS.GRAY.G2};

	span {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	button {
		margin-left: auto;
		cursor: pointer;
	}

	svg {
		width: 1.8rem;
	}

	.location-icon {
		width: 1.4rem;
		margin-left: 0.2rem;
		path {
			fill: ${COLORS.GRAY.G3};
		}
	}
`;

const EditLink = styled.button`
	padding: 0.2rem;

	&:hover {
		border-radius: 2px;
		background-color: ${colors.GREY.F0};
	}
`;

function formatData(data: {
	date: string;
	time: string;
	airportData: Record<string, any>;
	locationData: any;
	paxAndLuggage: any;
	transferType: TAirportTransfersSearchFormState['transferType'];
}) {
	const {
		date,
		time,
		airportData,
		locationData,
		paxAndLuggage: { PASSENGERS, LUGGAGE },
		transferType,
	} = data;

	const formattedDate = dayjs(`${date} ${time}`).format(
		`ddd, D MMM [${strings.AT}] h:mm A`,
	);

	const airportName = airportData ? airportData.airportName : '';
	const addressText = locationData ? locationData.addressText : '';

	return {
		dateTimeString: formattedDate,
		from: transferType === 'AIRPORT_DROPOFF' ? addressText : airportName,
		to: transferType === 'AIRPORT_DROPOFF' ? airportName : addressText,
		paxSelectionText: `${PASSENGERS} Adult${
			PASSENGERS > 1 ? 's' : ''
		}, ${LUGGAGE} luggage piece${LUGGAGE > 1 ? 's' : ''}`,
	};
}
