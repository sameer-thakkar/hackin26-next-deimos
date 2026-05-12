import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import Transportation from '@headout/onix/web/category/transportation/Transportation';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Edit from '@headout/onix/web/ui/stroke/Edit';
import Location from '@headout/onix/web/ui/stroke/Location';
import Users from '@headout/onix/web/ui/stroke/Users';

import Conditional from 'Components/common/conditional';
import { DateCard } from 'Components/common/dateCard';

import { CircleSVG } from 'Assets/svg/airportTransfers/checkoutPage';

import { useSyncStateToRoute } from 'Hooks/privateAirportTransfers/useSyncStateToRoute';
import { useVehicleCategory } from 'Hooks/privateAirportTransfers/useVechileCategory';
import {
	formatUsingDayJS,
	getDateDayAndMonth,
	localDateTimetoJSDate,
} from 'Utils/dateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingState } from '../hooks/useBookingState';

export const AirportTransferSelectionInfo = () => {
	const intl = useIntlAdapter();
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);
	const { pricing } = useBookingState();

	const {
		pickupDate,
		pickupTime,
		paxAndLuggage,
		airportData,
		locationData,
		transferType,
	} = state;

	const { from, to, paxSelectionText } = formatData({
		intl,
		date: pickupDate,
		time: pickupTime,
		airportData,
		locationData,
		paxAndLuggage,
		transferType,
	});
	const dateTime = localDateTimetoJSDate(pickupDate, pickupTime);
	const { date: dateNumber, month, day } = getDateDayAndMonth(pickupDate);
	const time = formatUsingDayJS(dateTime, 'LT');
	const isFirstAvailableDateSelected =
		pricing?.sortedInventoryDates?.[0] === pickupDate;

	const router = useRouter();

	const handleEdit = () => {
		router.back();
		return;
	};

	const vehicleName = useVehicleCategory(handleEdit);

	useSyncStateToRoute(state);

	return (
		<StyledContainer>
			<DateCard
				date={dateNumber}
				month={month}
				day={day}
				triggerAnimation={isFirstAvailableDateSelected}
			/>
			<div>
				<Conditional if={!!vehicleName}>
					<InfoRow
						icon={
							<Icon
								svg={Transportation}
								width={16}
								aria-label='vehicle name'
							/>
						}
						text={vehicleName}
						onEditClick={handleEdit}
						type='vehicle name'
					/>
				</Conditional>

				<InfoRow
					icon={<CircleSVG />}
					text={from}
					onEditClick={handleEdit}
					type='from location'
				/>
				<DashedLine />
				<InfoRow
					icon={
						<Icon
							svg={Location}
							width={16}
							aria-label='to location'
						/>
					}
					text={to}
					onEditClick={handleEdit}
					type='to location'
				/>

				<InfoRow
					icon={<Icon svg={Clock} width={16} aria-label='time' />}
					text={time}
					onEditClick={handleEdit}
					type='date and time'
				/>
				<InfoRow
					icon={
						<Icon
							svg={Users}
							width={16}
							aria-label='pax and luggage'
						/>
					}
					text={paxSelectionText}
					onEditClick={handleEdit}
					type='pax and luggage'
				/>
			</div>
		</StyledContainer>
	);
};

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
				<Icon svg={Edit} aria-label={`edit ${type}`} />
			</EditLink>
		</StyledRowContainer>
	);
};

const DashedLine = styled.div`
	position: absolute;
	height: 0.9rem;
	border-left: 1px dashed ${colors.GREY['88']};
	top: 34%;
	left: 8.5px;
`;

const StyledContainer = styled.div`
	display: flex;
	gap: 0.75rem;

	padding: 0 1rem;
	margin-bottom: 1rem;

	position: relative;

	& > div:last-child {
		position: relative;
		margin-top: auto;
		margin-bottom: auto;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		flex-grow: 1;
	}

	@media (max-width: 768px) {
		margin-top: 1rem;
	}
`;

const StyledRowContainer = styled.div`
	display: grid;
	grid-template-columns: 1.25rem 1fr 1.25rem;
	gap: 0.5rem;
	align-items: center;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY_DS.G2};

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
		width: 1.125rem;
	}

	.location-icon {
		width: 0.875rem;
		margin-left: 0.125rem;
		path {
			fill: ${colors.GREY_DS.G3};
		}
	}
`;

const EditLink = styled.button`
	padding: 0.125rem;

	&:hover {
		border-radius: 2px;
		background-color: ${colors.GREY.F0};
	}
`;

export function formatData(data: {
	intl: TIntlAdapter;
	date: string;
	time: string;
	airportData: Record<string, any>;
	locationData: any;
	paxAndLuggage: any;
	transferType: TAirportTransfersSearchFormState['transferType'];
}) {
	const {
		intl,
		date,
		time,
		airportData,
		locationData,
		paxAndLuggage: { PASSENGERS },
		transferType,
	} = data;

	const formattedDate = dayjs(`${date} ${time}`).format(
		`ddd, D MMM [${intl.t('AT')}] h:mma`,
	);

	const airportName = airportData ? airportData.airportName : '';
	const addressText = locationData ? locationData.addressText : '';

	return {
		dateTimeString: formattedDate,
		from: transferType === 'AIRPORT_DROPOFF' ? addressText : airportName,
		to: transferType === 'AIRPORT_DROPOFF' ? airportName : addressText,
		paxSelectionText: `${PASSENGERS} ${
			PASSENGERS > 1
				? intl.t('PRIVATE_AIRPORT_TRANSFER.GUESTS')
				: intl.t('PRIVATE_AIRPORT_TRANSFER.GUEST')
		} `,
	};
}
