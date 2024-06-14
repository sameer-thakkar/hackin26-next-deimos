import { useEffect, useRef, useState } from 'react';
import { RootStateOrAny, useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import dayjs, { Dayjs } from 'dayjs';
import { Dispatch } from 'redux';
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';

import { CalendarIcon, ClockIcon } from 'Assets/svg/airportTransfers/search';

import { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import {
	getOrdinatedDate,
	pushStateToQuery,
} from 'Utils/airportTransfers/index';
import { trackEvent } from 'Utils/analytics';

import {
	setCurrentFormStep,
	setPickupDate,
	setPickupTime,
} from 'Actions/airportTransferSearch';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { TIME_FORMAT, TIME_FORMAT_DISPLAY } from 'Constants/airportTransfers';
import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { BasicCalendar } from '../basicCalendar';
import { Field } from '../field';
import { TimePickerDropdown } from '../timePickerDropdown';

import { DateTimeSelectorContainer } from './style';

export const DateTimeSelector = ({
	onChange,
}: {
	onChange: (update: TAirportTransfersSearchFormStatePartialUpdate) => void;
}) => {
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);

	const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);

	const calendarDropdownRef = useRef<HTMLDivElement>(null);

	const timePickerDropdownRef = useRef<HTMLDivElement>(null);

	useCaptureClickOutside(calendarDropdownRef, () => setIsCalendarOpen(false));

	useCaptureClickOutside(timePickerDropdownRef, () =>
		setIsTimePickerOpen(false),
	);

	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const { pickupDate, pickupTime } = state;

	const dispatch = useDispatch<Dispatch<any>>();

	const router = useRouter();

	useEffect(() => {
		if (state.currentFormStep === 'pickupDate' && !pickupDate) {
			setIsCalendarOpen(true);
		}
	}, [pickupDate, state.currentFormStep]);

	useEffect(() => {
		if (state.currentFormStep === 'pickupTime' && !pickupTime) {
			setIsTimePickerOpen(true);
		}
	}, [pickupTime, state.currentFormStep]);

	const handleDateSelect = (date: Dayjs) => {
		setIsCalendarOpen(false);

		const dateFormatted = date.format('YYYY-MM-DD');

		dispatch(setPickupDate(dateFormatted));

		pushStateToQuery({
			pickupDate: dateFormatted,
		});

		dispatch(
			setBookingDate(
				{ id: router.query.id as string, date: dateFormatted },
				false,
			),
		);

		onChange({
			pickupDate: dateFormatted,
		});

		dispatch(setCurrentFormStep('pickupTime'));
	};

	const handleTimeSelect = (time: string) => {
		setIsTimePickerOpen(false);

		dispatch(setPickupTime(time));

		pushStateToQuery({
			pickupTime: time,
		});
		dispatch(
			setBookingTime({ id: router.query.id as string, time }, false),
		);

		onChange({
			pickupTime: time,
		});

		dispatch(setCurrentFormStep('paxAndLuggage'));
	};

	return (
		<DateTimeSelectorContainer
			$isFocused={isCalendarOpen || isTimePickerOpen}
		>
			<Field
				onClick={() => {
					setIsCalendarOpen(true);
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
						'Field Name': 'Pickup date',
					});
				}}
				icon={<CalendarIcon />}
				title={strings.PRIVATE_AIRPORT_TRANSFER.PICKUP_DATE}
				placeholderTitle={strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DATE}
				value={pickupDate ? dayjs(pickupDate).format('DD/MM/YYYY') : ''}
				isFocused={isCalendarOpen}
			/>

			<Conditional if={isCalendarOpen}>
				<BasicCalendar
					ref={calendarDropdownRef}
					selectedDate={pickupDate}
					onDateSelect={handleDateSelect}
				/>
			</Conditional>

			<Separator />

			<Field
				icon={<ClockIcon />}
				onClick={() => {
					setIsTimePickerOpen(true);
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
						'Field Name': 'Pickup time',
					});
				}}
				title={strings.PRIVATE_AIRPORT_TRANSFER.PICKUP_TIME}
				placeholderTitle={strings.PRIVATE_AIRPORT_TRANSFER.SELECT_TIME}
				value={
					pickupTime
						? dayjs(pickupTime, TIME_FORMAT).format(
								TIME_FORMAT_DISPLAY,
						  )
						: ''
				}
				isFocused={isTimePickerOpen}
			/>

			{isTimePickerOpen ? (
				<TimePickerDropdown
					ref={timePickerDropdownRef}
					onTimeSelect={handleTimeSelect}
				/>
			) : null}
		</DateTimeSelectorContainer>
	);
};

const Separator = styled.div`
	width: 1px;
	height: 1.5rem;
	background-color: ${COLORS.GRAY.G6};
`;
