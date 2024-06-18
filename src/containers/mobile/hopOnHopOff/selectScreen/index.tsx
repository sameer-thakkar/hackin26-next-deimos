import { ReactNode, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';
import styled from 'styled-components';

import Calendar from 'Containers/common/calendar';
import RoutesSection from 'Containers/common/hohoExperiencePage/routesSection';

import Conditional from 'Components/common/conditional';
import HopOnHopOffBanner from 'Components/common/hopOnHopOff/banner';
import BottomCta from 'Components/common/hopOnHopOff/bottomCta';
import HopOnHopOffDetailsSection from 'Components/common/hopOnHopOff/contentSections/details';
import HopOnHopOffInclusionsSection from 'Components/common/hopOnHopOff/contentSections/inclusions';
import HopOnHopOffReviewsSection from 'Components/common/hopOnHopOff/contentSections/reviews';
import HopOnHopOffHeader from 'Components/common/hopOnHopOff/header';
import HopOnHopMobileVariantSelector from 'Components/mobile/hopOnHopOff/variantSelector';

import { trackEvent, trackSectionViewedEvent } from 'Utils/analytics';
import { getBookingFlowRoute, getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import {
	getCurrentCityTimeZone,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { setBookingSlot } from 'Actions/booking';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

const CalendarContainer = styled.div`
	.calendar-wrapper {
		height: 85vh !important;
	}
`;

const ContentSectionWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2.25rem;

	margin-top: 0.5rem;
	padding: 0 1rem;
	margin-bottom: 11rem;
	overflow-x: hidden;
`;

const HopOnHopOffSelectScreenMobile = ({
	children,
	isPaxSelection = false,
}: {
	children?: ReactNode;
	isPaxSelection?: boolean;
}) => {
	const { query } = useRouter();
	const { id, lang } = query;
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [isTimeSelectorOpen, setIsTimeSelectorOpen] = useState(false);
	const dispatch = useDispatch();

	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		product,
		timezone,
		pricing,
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedTime: getSelectedTime(state, id),
		selectedTourId: getSelectedTourId(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		product: getProduct(state, id),
		timezone: getCurrentCityTimeZone(state),
		pricing: getPricing(state, id),
	}));

	const { name } = product ?? {};

	const onProceedToCheckout = (startTime?: string) => {
		if (!selectedTime && !startTime) {
			setIsTimeSelectorOpen(true);
			return;
		}

		const nextRoute = getBookingFlowRoute({
			lang,
			stage: BOOKING_FLOW_STAGE.SELECT,
			subStage: BOOKING_FLOW_SUBSTAGE.PAX,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			hohoExperimentVariant: VARIANTS.TREATMENT,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SELECT,
			subStage: BOOKING_FLOW_SUBSTAGE.PAX,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			hohoExperimentVariant: VARIANTS.TREATMENT,
		});

		Router.push(nextRoute, nextUrl);
	};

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
			<HopOnHopOffBanner />
			<HopOnHopMobileVariantSelector
				onMoreDatesClick={openCalendar}
				openTimeSelector={isTimeSelectorOpen}
				onTimeSelectorClose={selectedTime => {
					setIsTimeSelectorOpen(false);
					onProceedToCheckout(selectedTime);
				}}
			/>
			<ContentSectionWrapper id='content-section-wrapper'>
				<HopOnHopOffInclusionsSection
					tgid={Number(id)}
					hideInclusions
				/>
				<RoutesSection />
				<HopOnHopOffDetailsSection tgid={Number(id)} />
				<HopOnHopOffReviewsSection tgid={Number(id)} />
			</ContentSectionWrapper>

			<Conditional if={isCalendarOpen}>
				<CalendarContainer>
					<Calendar
						id={id}
						onClose={closeCalendar}
						changeQueryOnSelection={true}
						trackDateSelected={onCalendarDateSelected}
						shouldNotFireCalendarOpenEvents
					/>
				</CalendarContainer>
			</Conditional>
			<Conditional if={!isPaxSelection}>
				<BottomCta onProceedClicked={onProceedToCheckout} />
			</Conditional>

			{children}
		</>
	);
};

export default HopOnHopOffSelectScreenMobile;
