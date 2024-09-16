import { ReactNode, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Calendar from 'Containers/common/calendar';
import RoutesSection from 'Containers/common/hohoExperiencePage/routesSection';
import BottomBar from 'Containers/mobile/bottomBar';

import Conditional from 'Components/common/conditional';
import HopOnHopOffBanner from 'Components/common/hopOnHopOff/banner';
import BottomCta from 'Components/common/hopOnHopOff/bottomCta';
import HopOnHopOffDetailsSection from 'Components/common/hopOnHopOff/contentSections/details';
import HopOnHopOffInclusionsSection from 'Components/common/hopOnHopOff/contentSections/inclusions';
import HopOnHopOffReviewsSection from 'Components/common/hopOnHopOff/contentSections/reviews';
import HopOnHopOffHeader from 'Components/common/hopOnHopOff/header';
import { SlideInAnimate } from 'Components/common/slideInAnimate';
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
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

const CalendarContainer = styled.div`
	.calendar-wrapper {
		height: 85vh !important;
	}
`;

const ContentSectionWrapper = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 2.25rem;

	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2
			? `
		margin-top: 0.75rem;
	`
			: `
		margin-top: 0.5rem;
	`}
	padding: 0 1rem;
	margin-bottom: 11rem;
	overflow-x: hidden;
`;

const HohoBottomBarWrapper = styled.div`
	.bottom-bar-hoho {
		position: static;
	}
`;

const HopOnHopOffSelectScreenMobile = ({
	children,
	showHoHoExperimentV2,
	isPaxSelection = false,
}: {
	children?: ReactNode;
	isPaxSelection?: boolean;
	showHoHoExperimentV2: boolean;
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

	const nextRoute = getBookingFlowRoute({
		lang,
		stage: BOOKING_FLOW_STAGE.SELECT,
		subStage: BOOKING_FLOW_SUBSTAGE.PAX,
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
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
	});

	const onProceedToCheckout = (startTime?: string) => {
		if (!selectedTime && !startTime) {
			setIsTimeSelectorOpen(true);
			return;
		}

		trackEvent({
			eventName: 'Select Page CTA Clicked',
			Label: 'Next',
			'Drawer Type': 'Main Drawer',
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
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_DATE_SELECTED,
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: computeDaysTillExperience(
				date,
				timezone,
			),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: 'User',
			[ANALYTICS_PROPERTIES.PLACEMENT]: 'Calendar',
		});
		const banner = document.getElementById('hoho-banner');
		window.scrollTo({
			top: banner?.getBoundingClientRect().height,
			behavior: 'smooth',
		});
	};

	return (
		<>
			<HopOnHopOffHeader showHoHoExperimentV2={showHoHoExperimentV2} />
			<HopOnHopOffBanner showHoHoExperimentV2={showHoHoExperimentV2} />
			<HopOnHopMobileVariantSelector
				onMoreDatesClick={openCalendar}
				openTimeSelector={isTimeSelectorOpen}
				onTimeSelectorClose={selectedTime => {
					setIsTimeSelectorOpen(false);
					onProceedToCheckout(selectedTime);
				}}
				showHoHoExperimentV2={showHoHoExperimentV2}
			/>
			<ContentSectionWrapper
				id='content-section-wrapper'
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				{showHoHoExperimentV2 ? (
					<>
						<RoutesSection
							showHoHoExperimentV2={showHoHoExperimentV2}
						/>
						<HopOnHopOffInclusionsSection
							tgid={Number(id)}
							hideInclusions
							showHoHoExperimentV2={showHoHoExperimentV2}
						/>
					</>
				) : (
					<>
						<HopOnHopOffInclusionsSection
							tgid={Number(id)}
							hideInclusions
							showHoHoExperimentV2={showHoHoExperimentV2}
						/>
						<RoutesSection
							showHoHoExperimentV2={showHoHoExperimentV2}
						/>
					</>
				)}
				<HopOnHopOffDetailsSection
					tgid={Number(id)}
					showHoHoExperimentV2={showHoHoExperimentV2}
				/>
				<HopOnHopOffReviewsSection
					tgid={Number(id)}
					showHoHoExperimentV2={showHoHoExperimentV2}
				/>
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
			<Conditional if={!isPaxSelection && !showHoHoExperimentV2}>
				<BottomCta onProceedClicked={onProceedToCheckout} />
			</Conditional>
			<Conditional if={showHoHoExperimentV2}>
				<SlideInAnimate
					in={!!selectedTourId}
					animateDurationInMS={300}
					timingFunction='ease-in-out'
					additionalStyles={{
						position: 'fixed',
						bottom: 0,
						left: 0,
						right: 0,
						zIndex: 5,
					}}
				>
					<HohoBottomBarWrapper>
						<BottomBar
							id={id}
							show={true}
							nextRoute={nextRoute}
							nextUrl={nextUrl}
							drawerType={MWEB_DRAWER_TYPES.TIME_DRAWER}
							isOpenDated={false}
							isRevampExp={false}
							tourId={selectedTourId}
							containerClassName='bottom-bar-hoho'
							onProceedToCheckout={onProceedToCheckout}
							showHoHoExperimentV2={showHoHoExperimentV2}
						/>
					</HohoBottomBarWrapper>
				</SlideInAnimate>
			</Conditional>

			{children}
		</>
	);
};

export default HopOnHopOffSelectScreenMobile;
