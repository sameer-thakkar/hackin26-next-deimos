import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer/src/constants/colors';

import Calendar from 'Containers/common/calendar';
import HopOnHopOffContentSection from 'Containers/desktop/hopOnHopOff/contentSection';

import Conditional from 'Components/common/conditional';
import DvtPicker from 'Components/common/DvtPicker';
import HopOnHopOffBanner from 'Components/common/hopOnHopOff/banner';
import HopOnHopOffHeader from 'Components/common/hopOnHopOff/header';

import { trackEvent, trackSectionViewedEvent } from 'Utils/analytics';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import {
	getCurrentCityTimeZone,
	getPricing,
	getProduct,
	getSelectedTourId,
} from 'Utils/stateUtils';

import { setBookingSlot } from 'Actions/booking';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

const DvtPickerContainer = styled.div`
	position: sticky;
	top: 6.25rem;
	margin-top: -4rem;
	left: 100%;
	width: fit-content;
	z-index: 1;
	align-self: flex-start;
`;

const SelectPageWrapper = styled.div`
	position: relative;

	width: 75rem;

	margin: 0 auto;

	display: flex;
	flex-direction: row-reverse;
	justify-content: space-between;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
`;

const HopOnHopOffSelectScreen = () => {
	const { query } = useRouter();
	const { id } = query;

	const product = useSelector(state => getProduct(state, id));
	const pricing = useSelector(state => getPricing(state, id));
	const timezone = useSelector(state => getCurrentCityTimeZone(state));
	const selectedTourId = useSelector(state => getSelectedTourId(state, id));
	const dispatch = useDispatch();

	const { name } = product ?? {};

	const [isCalendarOpen, setIsCalendarOpen] = useState(false);

	useEffect(() => {
		trackEvent({
			eventName: SELECT_PAGE.PAGE_VIEWED,
		});

		trackSectionViewedEvent([
			'Inclusions',
			'Routes & Schedules',
			'Need to Know',
			'Gallery',
			'Tickets',
			'Cancellation Policy',
			'Ratings & Reviews',
			'Footer',
		]);
	}, []);

	const openCalendar = () => {
		setIsCalendarOpen(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.CALENDAR_OPENED,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: name,
			Action: 'More Dates',
		});
	};

	const closeCalendar = () => {
		setIsCalendarOpen(false);
		trackEvent({
			eventName: ANALYTICS_EVENTS.CALENDAR_CLOSED,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: name,
		});
	};

	const onCalendarDateSelected = ({
		date,
	}: {
		date: string;
		tourId: number;
		id: number;
	}) => {
		dispatch(
			setBookingSlot({
				id,
				pricing,
				time: null,
				fallbackToBookingTime: false,
				tourId: Number(selectedTourId),
			}),
		);

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_DATE_SELECTED,
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: computeDaysTillExperience(
				date,
				timezone,
			),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: 'User',
			[ANALYTICS_PROPERTIES.PLACEMENT]: 'Calendar',
		});
	};

	return (
		<>
			<HopOnHopOffHeader />
			<HopOnHopOffBanner showHoHoExperimentV2={false} />

			<SelectPageWrapper>
				<DvtPickerContainer>
					<DvtPicker onMoreDatesClick={openCalendar} />
				</DvtPickerContainer>
				<HopOnHopOffContentSection />
			</SelectPageWrapper>

			<Conditional if={isCalendarOpen}>
				<Calendar
					id={id}
					onClose={closeCalendar}
					changeQueryOnSelection={true}
					trackDateSelected={onCalendarDateSelected}
					shouldNotFireCalendarOpenEvents
				/>
			</Conditional>
		</>
	);
};

export default HopOnHopOffSelectScreen;
