import { useCallback } from 'react';
import { RootStateOrAny, useDispatch, useSelector } from 'react-redux';
import Router from 'next/router';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { CalendarIcon, ClockIcon } from 'Assets/svg/airportTransfers/search';

import {
	getMobileOrdinatedDate,
	pushStateToQuery as pushStateToRouteQuery,
} from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';

import {
	searchFormNextStep,
	searchFormPrevStep,
	setCurrentFormStep,
	setPickupDate,
	setPickupTime,
} from 'Actions/airportTransferSearch';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import {
	MWEB_BOTTOM_SHEET_HEIGHT_PERCENT,
	TIME_FORMAT,
	TIME_FORMAT_DISPLAY,
} from 'Constants/airportTransfers';
import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { BasicCalendarMobile } from '../basicCalendarMobile';
import { BottomSheetNavigation } from '../bottomSheetNavigation';
import { Field } from '../field';

import { ScrollableTimePicker } from './scrollableTimePicker';

dayjs.extend(customParseFormat);

export const DateTimeSelectorMobile = () => {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const isDateSelectOpen = state.currentFormStep === 'pickupDate';

	const isTimeSelectOpen = state.currentFormStep === 'pickupTime';

	const { pickupDate, pickupTime } = state;

	const dispatch = useDispatch();

	const handleFieldClick = (type: 'date' | 'time') => {
		const payload = type === 'date' ? 'pickupDate' : 'pickupTime';

		dispatch(setCurrentFormStep(payload));

		trackEvent({
			eventName: [ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED],
			'Field Name': type === 'date' ? 'Pickup Date' : 'Pickup Time',
		});
	};

	const handleBackClick = () => {
		dispatch(searchFormPrevStep());
	};

	const handleNextClick = () => {
		dispatch(searchFormNextStep());
	};

	const handleClose = () => {
		dispatch(setCurrentFormStep(null));
	};

	const handleTimeSelect = useCallback(
		(time: Dayjs) => {
			const formattedTimeString = time.format(TIME_FORMAT);

			dispatch(setPickupTime(formattedTimeString));

			pushStateToRouteQuery({
				pickupTime: formattedTimeString,
			});

			dispatch(
				setBookingTime(
					{
						id: Router.query.id as string,
						time: formattedTimeString,
					},
					false,
				),
			);
		},
		[dispatch],
	);

	const handleDateSelect = (date: Dayjs) => {
		const dateFormatted = date.format('YYYY-MM-DD');

		dispatch(setPickupDate(dateFormatted));

		pushStateToRouteQuery({
			pickupDate: dateFormatted,
		});

		dispatch(
			setBookingDate(
				{
					id: Router.query.id as string,
					date: dateFormatted,
				},
				false,
			),
		);
	};

	const displayTime =
		pickupTime && dayjs(pickupTime, TIME_FORMAT).isValid()
			? dayjs(pickupTime, TIME_FORMAT).format(TIME_FORMAT_DISPLAY)
			: '';

	return (
		<DateTimeContainer>
			<Field
				icon={<CalendarIcon />}
				placeholder='Pickup Date'
				onClick={() => handleFieldClick('date')}
				value={pickupDate ? getMobileOrdinatedDate(pickupDate) : ''}
				readOnly
			/>

			<Conditional if={isDateSelectOpen}>
				<SlideUpPopup
					popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_PERCENT}
					onClose={handleClose}
					heading='Pickup Date'
					showCloseButton
				>
					<BasicCalendarMobile
						date={pickupDate}
						onDateSelect={handleDateSelect}
					/>

					<BottomSheetNavigation
						currentStepNumber={3}
						handleBackClick={handleBackClick}
						handleNextClick={handleNextClick}
						isNextDisabled={!pickupDate}
					/>
				</SlideUpPopup>
			</Conditional>

			<Field
				icon={<ClockIcon />}
				placeholder='Pickup Time'
				onClick={() => handleFieldClick('time')}
				readOnly
				value={displayTime}
			/>

			<Conditional if={isTimeSelectOpen}>
				<SlideUpPopup
					popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_PERCENT}
					onClose={handleClose}
					heading='Pickup Time'
					showCloseButton
				>
					<ScrollableTimePicker
						onTimeSelect={handleTimeSelect}
						initTime={pickupTime}
					/>

					<BottomSheetNavigation
						currentStepNumber={4}
						handleBackClick={handleBackClick}
						handleNextClick={handleNextClick}
						isNextDisabled={false}
					/>
				</SlideUpPopup>
			</Conditional>
		</DateTimeContainer>
	);
};

const DateTimeContainer = styled.div`
	display: flex;
	gap: 1.2rem;
`;
