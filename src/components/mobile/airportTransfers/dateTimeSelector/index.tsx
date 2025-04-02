import { useCallback, useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import Router from 'next/router';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Clock from '@headout/onix/web/ui/stroke/Clock';

import Conditional from 'Components/common/conditional';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { pushStateToQuery as pushStateToRouteQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';

import {
	searchFormNextStep,
	searchFormPrevStep,
	setCurrentFormStep,
	setPickupDate,
	setPickupTime,
} from 'Actions/airportTransferSearch';
import { setBookingDate } from 'Actions/booking';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import {
	MWEB_BOTTOM_SHEET_HEIGHT_VIEWPORT_UNITS,
	TIME_FORMAT,
	TIME_FORMAT_DISPLAY,
} from 'Constants/airportTransfers';
import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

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

	const [localTimeState, setLocalTimeState] = useState(pickupTime); // HH:mm:ss

	useEffect(() => {
		if (isDateSelectOpen) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type': 'Pickup date',
			});
		}
	}, [isDateSelectOpen]);

	useEffect(() => {
		if (isTimeSelectOpen) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type': 'Pickup time"',
			});
		}
	}, [isTimeSelectOpen]);

	const handleFieldClick = (type: 'date' | 'time') => {
		const payload = type === 'date' ? 'pickupDate' : 'pickupTime';

		dispatch(setCurrentFormStep(payload));

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name': type === 'date' ? 'Pickup date' : 'Pickup time',
		});
	};

	const handleBackClick = () => {
		dispatch(searchFormPrevStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Back',
			'Drawer Type': isDateSelectOpen ? 'Pickup date' : 'Pickup time',
		});
	};

	const handleTimeSelectClose = () => {
		dispatch(setPickupTime(localTimeState));

		pushStateToRouteQuery({
			pickupTime: localTimeState,
		});

		dispatch(searchFormNextStep());
	};

	const handleNextClick = () => {
		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Next',
			'Drawer Type': isDateSelectOpen ? 'Pickup date' : 'Pickup time',
		});

		if (isDateSelectOpen) {
			dispatch(searchFormNextStep());
			return;
		}

		handleTimeSelectClose();
	};

	const handleTimeSelect = useCallback(
		(time: Dayjs) => {
			const formattedTimeString = time.format(TIME_FORMAT);
			setLocalTimeState(formattedTimeString);
		},
		[setLocalTimeState],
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
				icon={<Icon svg={Calendar} />}
				placeholder={
					!pickupDate
						? strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DATE
						: strings.PRIVATE_AIRPORT_TRANSFER.PICKUP_DATE
				}
				qaMarker='input-Pickup Date'
				onClick={() => handleFieldClick('date')}
				value={
					pickupDate ? dayjs(pickupDate).format('MMM D, YYYY') : ''
				}
				readOnly
			/>

			<Conditional if={isDateSelectOpen}>
				<SlideUpPopup
					popupHeight={'80svh'}
					onClose={() => dispatch(setCurrentFormStep(null))}
					heading={strings.PRIVATE_AIRPORT_TRANSFER.SELECT_DATE}
					showCloseButton
				>
					<BasicCalendarMobile
						date={pickupDate}
						onDateSelect={handleDateSelect}
					/>

					<BottomSheetNavigation
						currentStepNumber={2}
						handleBackClick={handleBackClick}
						handleNextClick={handleNextClick}
						isNextDisabled={!pickupDate}
					/>
				</SlideUpPopup>
			</Conditional>

			<Field
				icon={<Icon svg={Clock} />}
				placeholder={
					!pickupTime
						? strings.PRIVATE_AIRPORT_TRANSFER.SELECT_TIME
						: strings.PRIVATE_AIRPORT_TRANSFER.PICKUP_TIME
				}
				onClick={() => handleFieldClick('time')}
				readOnly
				value={displayTime}
				qaMarker='input-Pickup Time'
			/>

			<Conditional if={isTimeSelectOpen}>
				<SlideUpPopup
					popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_VIEWPORT_UNITS}
					onClose={handleTimeSelectClose}
					heading={strings.PRIVATE_AIRPORT_TRANSFER.SELECT_TIME}
					showCloseButton
				>
					<ScrollableTimePicker
						onTimeSelect={handleTimeSelect}
						initTime={pickupTime}
					/>

					<BottomSheetNavigation
						currentStepNumber={3}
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
	gap: 0.75rem;
`;
