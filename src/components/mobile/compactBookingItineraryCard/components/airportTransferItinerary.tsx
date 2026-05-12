import { useCallback } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Icon } from '@headout/eevee';
import Transportation from '@headout/onix/web/category/transportation/Transportation';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Location from '@headout/onix/web/ui/stroke/Location';
import Users from '@headout/onix/web/ui/stroke/Users';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { DateCard } from 'Components/common/dateCard';
import { formatData } from 'Components/desktop/bookingItineraryCard/components/airportTransferSelectionInfo';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { CircleSVGGrey } from 'Assets/svg/airportTransfers/checkoutPage';
import { CalendarSmall } from 'Assets/svg/checkout/Calendar';

import { useSyncStateToRoute } from 'Hooks/privateAirportTransfers/useSyncStateToRoute';
import { useVehicleCategory } from 'Hooks/privateAirportTransfers/useVechileCategory';
import {
	formatUsingDayJS,
	getDateDayAndMonth,
	localDateTimetoJSDate,
} from 'Utils/dateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import {
	CHECKOUT_DATE_TIME_DELIMITER,
	DAY_MONTH_DATE_YEAR_FORMAT,
} from 'Constants/constants';

import { RowLayout, Text } from './style';

const containerClass = css({
	display: 'flex',
	gap: 'space.12',
	alignItems: 'flex-start',
});

const itineraryDetailsClass = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.6',
});

const RelativeRowLayout = styled(RowLayout)`
	position: relative;
`;

const connectorClass = css({
	position: 'absolute',
	borderTop: '1px dashed #9F9F9F',
	width: '16px',
	bottom: '-5px',
	left: '0px',
	rotate: '90deg',
});

const fullHeightConnectorClass = cx(
	connectorClass,
	css({
		width: '100% !important',
		bottom: '0px !important',
		left: 'calc(8px - 50%) !important',
	}),
);

const iconClass = css({
	marginBottom: 'auto',
	marginTop: '3px',
	background: 'white',
	zIndex: 1,
});

const fromToElClass = css({
	display: 'flex',
	gap: 'space.6',
	flexDirection: 'column',
	position: 'relative',
	overflow: 'hidden',
});

export const AirportTransferItinerary = ({
	viewOnSwipesheet,
}: {
	viewOnSwipesheet?: boolean;
}) => {
	const intl = useIntlAdapter();
	const airportTransferState = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState
	>(state => state.airportTransfersBookingDataStore);
	const { pricing } = useBookingState();

	const {
		pickupDate,
		pickupTime,
		paxAndLuggage,
		airportData,
		locationData,
		transferType,
	} = airportTransferState;

	const { from, to, paxSelectionText } = formatData({
		intl,
		date: pickupDate,
		time: pickupTime,
		airportData,
		locationData,
		paxAndLuggage,
		transferType,
	});

	const { date: dateNumber, month, day } = getDateDayAndMonth(pickupDate);
	const isFirstAvailableDateSelected =
		pricing?.sortedInventoryDates?.[0] === pickupDate;

	const dateTime = localDateTimetoJSDate(pickupDate, pickupTime);
	const date = formatUsingDayJS(dateTime, DAY_MONTH_DATE_YEAR_FORMAT);
	const time = formatUsingDayJS(dateTime, 'LT');
	const slotDescription = `${date} ${CHECKOUT_DATE_TIME_DELIMITER} ${time}`;
	const vehicleName = useVehicleCategory();

	useSyncStateToRoute(airportTransferState);

	const slotDescriptionEl = useCallback(
		() => (
			<RowLayout>
				<CalendarSmall aria-label='date and time' />
				<Text>{slotDescription}</Text>
			</RowLayout>
		),
		[slotDescription],
	)();

	const paxSelectionEl = useCallback(
		() => (
			<RowLayout>
				<Icon svg={Users} width={16} />
				<Text>{paxSelectionText}</Text>
			</RowLayout>
		),
		[paxSelectionText],
	)();

	const fromEl = useCallback(
		(showConnector: boolean) => (
			<RelativeRowLayout>
				<Icon
					svg={CircleSVGGrey}
					width={16}
					className={
						viewOnSwipesheet
							? cx(
									iconClass,
									css({
										marginTop: '0px !important',
									}),
							  )
							: ''
					}
				/>
				<Text
					$allowOverflow={viewOnSwipesheet}
					$removeBottomPadding={viewOnSwipesheet}
					className={
						viewOnSwipesheet
							? css({
									marginTop: '-3px !important',
							  })
							: ''
					}
				>
					{from}
				</Text>
				<Conditional if={showConnector}>
					<div className={connectorClass} />
				</Conditional>
			</RelativeRowLayout>
		),
		[from],
	);

	const toEl = useCallback(
		() => (
			<RowLayout>
				<Icon
					svg={Location}
					width={16}
					className={`${css({
						background: 'white',
						zIndex: 1,
						height: viewOnSwipesheet ? '100%' : 'auto',
					})} ${viewOnSwipesheet ? iconClass : ''}`}
				/>
				<Text
					$allowOverflow={viewOnSwipesheet}
					$removeBottomPadding={viewOnSwipesheet}
				>
					{to}
				</Text>
			</RowLayout>
		),
		[to],
	)();

	const timeEl = useCallback(
		() => (
			<RowLayout>
				<Icon svg={Clock} width={16} />
				<Text>{time}</Text>
			</RowLayout>
		),
		[time],
	)();

	const vehicleNameEl = useCallback(
		() => (
			<Conditional if={!!vehicleName}>
				<RowLayout>
					<Icon svg={Transportation} width={16} />
					<Text>{vehicleName}</Text>
				</RowLayout>
			</Conditional>
		),
		[vehicleName],
	)();

	if (viewOnSwipesheet) {
		return (
			<>
				{slotDescriptionEl}
				{vehicleNameEl}
				{paxSelectionEl}
				<div className={fromToElClass}>
					{fromEl(false)}
					{toEl}
					<div className={fullHeightConnectorClass} />
				</div>
			</>
		);
	}

	return (
		<div className={containerClass}>
			<DateCard
				date={dateNumber}
				month={month}
				day={day}
				triggerAnimation={isFirstAvailableDateSelected}
			/>
			<div className={itineraryDetailsClass}>
				{vehicleNameEl}
				{fromEl(true)}
				{toEl}
				{timeEl}
				{paxSelectionEl}
			</div>
		</div>
	);
};
