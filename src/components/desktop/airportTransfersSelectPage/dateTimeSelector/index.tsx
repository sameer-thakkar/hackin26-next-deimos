import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import type { Dispatch } from 'redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { Dropdown, Icon } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import { css } from '@headout/pixie/css';

import type { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { pushStateToQuery } from 'Utils/airportTransfers/index';
import { trackEvent } from 'Utils/analytics';

import {
	setCurrentFormStep,
	setPickupDate,
	setPickupTime,
} from 'Actions/airportTransferSearch';
import { setBookingDate } from 'Actions/booking';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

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

	const handleDateSelect = async (date: Dayjs) => {
		setIsCalendarOpen(false);

		const dateFormatted = date.format('YYYY-MM-DD');

		dispatch(setPickupDate(dateFormatted));

		await pushStateToQuery({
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

	const handleTimeSelect = async (time: string) => {
		setIsTimePickerOpen(false);

		dispatch(setPickupTime(time));

		await pushStateToQuery({
			pickupTime: time,
		});

		onChange({
			pickupTime: time,
		});

		dispatch(setCurrentFormStep('paxAndLuggage'));
	};

	return (
		<DateTimeSelectorContainer
			$isFocused={isCalendarOpen || isTimePickerOpen}
		>
			<Dropdown.Root
				open={isCalendarOpen}
				onOpenChange={setIsCalendarOpen}
				modal={false}
			>
				<Dropdown.Trigger
					className={css({
						height: '100%',
						marginRight: 'space.8',
						flex: '1',
					})}
				>
					<Field
						onClick={() => {
							trackEvent({
								eventName:
									ANALYTICS_EVENTS.AIRPORT_TRANSFERS
										.FIELD_CLICKED,
								'Field Name': 'Pickup date',
							});
						}}
						icon={
							<Icon
								svg={Calendar}
								className={LeftAlignInGridStyles}
							/>
						}
						title={strings.PRIVATE_AIRPORT_TRANSFER.ONWARD_JOURNEY}
						qaMarker='Pickup Date-field'
						placeholderTitle={
							strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DATE
						}
						value={
							pickupDate
								? dayjs(pickupDate).format('MMM D, YYYY')
								: ''
						}
						isFocused={isCalendarOpen}
					/>
				</Dropdown.Trigger>

				<Dropdown.Content
					className={css({
						padding: '0px!',
					})}
					align='start'
				>
					<BasicCalendar
						selectedDate={pickupDate}
						onDateSelect={handleDateSelect}
					/>
				</Dropdown.Content>
			</Dropdown.Root>

			<Separator />

			<Dropdown.Root
				modal={false}
				open={isTimePickerOpen}
				onOpenChange={setIsTimePickerOpen}
			>
				<Dropdown.Trigger
					className={css({
						flex: '1',
					})}
				>
					<Field
						icon={
							<Icon
								svg={Clock}
								className={LeftAlignInGridStyles}
							/>
						}
						onClick={() => {
							trackEvent({
								eventName:
									ANALYTICS_EVENTS.AIRPORT_TRANSFERS
										.FIELD_CLICKED,
								'Field Name': 'Pickup time',
							});
						}}
						title={strings.PRIVATE_AIRPORT_TRANSFER.PICKUP_TIME}
						placeholderTitle={
							strings.PRIVATE_AIRPORT_TRANSFER.SELECT_TIME
						}
						value={
							pickupTime
								? dayjs(pickupTime, TIME_FORMAT).format(
										TIME_FORMAT_DISPLAY,
								  )
								: ''
						}
						isFocused={isTimePickerOpen}
						qaMarker='Pickup Time-field'
					/>
				</Dropdown.Trigger>

				<Dropdown.Content
					align='start'
					className={css({
						minWidth: '9.75rem!',
						paddingX: '0px!',
						maxHeight: '15rem!',
					})}
					showScrollbar
				>
					<TimePickerDropdown onTimeSelect={handleTimeSelect} />
				</Dropdown.Content>
			</Dropdown.Root>
		</DateTimeSelectorContainer>
	);
};

const Separator = styled.div`
	width: 1px;
	height: 1.5rem;
	background-color: ${COLORS.GRAY.G6};
	align-self: center;
`;

const LeftAlignInGridStyles = css({
	gridRow: 'span 2',
});
