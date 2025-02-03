import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { Itinerary } from '@headout/espeon/components';
import { css } from '@headout/pixie/css';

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
import { HtmlContent } from 'Components/common/htmlContent';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { SlideInAnimate } from 'Components/common/slideInAnimate';
import HopOnHopMobileVariantSelector from 'Components/mobile/hopOnHopOff/variantSelector';

import { trackEvent, trackSectionViewedEvent } from 'Utils/analytics';
import { getBookingFlowRoute, getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { getCityCountryName } from 'Utils/cityUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import {
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getPrimarySubCategoryId,
	getPrimarySubCategoryName,
} from 'Utils/productUtils';
import {
	getCurrentCityTimeZone,
	getItineraries,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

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

const CalendarContainer = styled.div`
	.calendar-wrapper {
		height: 85vh !important;
	}
`;

const ContentSectionWrapper = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	position: relative;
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
	padding: 0 1rem 5.5rem 1rem;
	overflow-x: hidden;
`;

const routesSectionHeading = css({
	fontFamily: 'font.family.hd',
	fontWeight: 500,
	fontSize: 'font.size.18',
	letterSpacing: 'ls.6',
	lineHeight: 'lh.24',
	marginBottom: '0.75rem',
});

const RoutesAndScheduleWrapper = styled.div`
	margin-bottom: 2.25rem;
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
	showHopOnHopOffRevampExperiment,
}: {
	children?: ReactNode;
	isPaxSelection?: boolean;
	showHoHoExperimentV2: boolean;
	showHopOnHopOffRevampExperiment: boolean;
}) => {
	const { query } = useRouter();
	const { id, lang } = query;
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [isTimeSelectorOpen, setIsTimeSelectorOpen] = useState(false);

	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		product,
		timezone,
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedTime: getSelectedTime(state, id),
		selectedTourId: getSelectedTourId(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		product: getProduct(state, id),
		timezone: getCurrentCityTimeZone(state),
		currentCity: getCurrency,
	}));

	const itineraryData = useSelector(
		state => getItineraries(state, id)?.itineraries,
	);

	const { currentCity, country } = useSelector((state: RootStateOrAny) => {
		const currentCityCode = state?.city?.currentCityCode;
		const currentCity = state?.city?.citiesMap?.[currentCityCode];

		const country = getCityCountryName(
			state.citiesMap,
			currentCity?.cityCode,
		);

		return { currentCity, country };
	});

	const { name, summary } = product ?? {};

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

	const onToggleItinerarySwipeSheet = (open: boolean) => {
		const nav = document.querySelector(
			'.booking-flow-header',
		) as HTMLElement;
		if (nav) {
			nav.style.display = open ? 'none' : 'flex';
		}
	};

	const primaryCollectionId = getPrimaryCollectionId(product);
	const primaryCategoryId = getPrimaryCategoryId(product);
	const primarySubCategoryId = getPrimarySubCategoryId(product);
	const primaryCollectionName = getPrimaryCollectionName(product);
	const primaryCategoryName = getPrimaryCategoryName(product);
	const primarySubCategoryName = getPrimarySubCategoryName(product);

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
				showHopOnHopOffRevampExperiment={
					showHopOnHopOffRevampExperiment
				}
			/>
			<ContentSectionWrapper
				id='content-section-wrapper'
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				{showHoHoExperimentV2 ? (
					<div>
						<LP className={routesSectionHeading}>
							{strings.HOHO.ROUTES_SCHEDULES}
						</LP>
						{itineraryData?.length > 0 ? (
							<Itinerary
								itineraryData={itineraryData as any}
								strings={{
									ITINERARY: strings.ITINERARY,
									formatString: strings.formatString,
									PREVIOUS: strings.PREVIOUS,
									NEXT: strings.NEXT,
								}}
								lang={lang as any}
								trackEventFn={trackEvent}
								isMobile={true}
								isBot={false}
								isHohoItinerary={true}
								onToggleItinerarySwipeSheet={
									onToggleItinerarySwipeSheet
								}
								showTitle={false}
								additionalTrackingProperties={{
									currency: product.currency,
									city: (currentCity as any).cityCode,
									categoryId: primaryCategoryId,
									subCategoryId: primarySubCategoryId,
									categoryName: primaryCategoryName,
									subCategoryName: primarySubCategoryName,
									collectionId: primaryCollectionId,
									collectionName: primaryCollectionName,
									country,
									experienceName: product.name,
									tgid: product.id,
									pageType: 'Hop-On Hop-Off',
								}}
							/>
						) : (
							<RoutesAndScheduleWrapper>
								<HtmlContent
									htmlContent={summary}
									disableTranslate
								/>
							</RoutesAndScheduleWrapper>
						)}

						<HopOnHopOffInclusionsSection
							tgid={Number(id)}
							hideInclusions
							showHoHoExperimentV2={showHoHoExperimentV2}
						/>
					</div>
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
