import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { Itinerary } from '@headout/espeon/components/Itinerary';
import { css } from '@headout/pixie/css';

import Calendar from 'Containers/common/calendar';
import RoutesSection from 'Containers/common/hohoExperiencePage/routesSection';
import BottomBar from 'Containers/mobile/bottomBar';
import SelectionSwipesheets from 'Containers/mobile/SelectionSwipesheets';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import HopOnHopOffBanner from 'Components/common/hopOnHopOff/banner';
import BottomCta from 'Components/common/hopOnHopOff/bottomCta';
import HopOnHopOffInclusionsSection from 'Components/common/hopOnHopOff/contentSections/inclusions';
import { UserReviewCards } from 'Components/common/hopOnHopOff/contentSections/reviewCards';
import HopOnHopOffReviewsSection from 'Components/common/hopOnHopOff/contentSections/reviews';
import { DvtReviewsSection } from 'Components/common/hopOnHopOff/contentSections/reviews/dvtReviewSection';
import HopOnHopOffHeader from 'Components/common/hopOnHopOff/header';
import TabContainer from 'Components/common/hopOnHopOff/tabsSection';
import { HtmlContent } from 'Components/common/htmlContent';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { NewSelectPageDetailsSection } from 'Components/common/newSelectScreen/newSelectPageContent';
import RenderOneOf from 'Components/common/renderOneOf';
import { SlideInAnimate } from 'Components/common/slideInAnimate';
import HopOnHopMobileVariantSelector from 'Components/mobile/hopOnHopOff/variantSelector';
import HopOnHopOffDetailsSection from 'Components/mobile/newSelectPage/details';
import { ScrollButton } from 'Components/mobile/newSelectPage/scrollButton';

import { trackEvent, trackSectionViewedEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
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
	showHoHoExperimentV2,
	isPaxSelection = false,
	showHopOnHopOffRevampExperiment,
	isNewSelectPage,
	showCartPage,
}: {
	isPaxSelection?: boolean;
	showHoHoExperimentV2: boolean;
	showHopOnHopOffRevampExperiment: boolean;
	isNewSelectPage?: boolean;
	showCartPage?: boolean;
}) => {
	const router = useRouter();
	const { query } = router;

	const { id, lang } = query;

	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		product,
		timezone,
		itineraryData,
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedTime: getSelectedTime(state, id),
		selectedTourId: getSelectedTourId(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		product: getProduct(state, id),
		timezone: getCurrentCityTimeZone(state),
		currentCity: getCurrency,
		itineraryData: getItineraries(state, id)?.itineraries,
	}));

	const { currentCity, country } = useSelector((state: RootStateOrAny) => {
		const currentCityCode = state?.city?.currentCityCode;
		const currentCity = state?.city?.citiesMap?.[currentCityCode];
		const country = getCityCountryName(
			state.citiesMap,
			currentCity?.cityCode,
		);
		return { currentCity, country };
	});

	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [isTimeSelectorOpen, setIsTimeSelectorOpen] = useState(false);
	const [isScrollButtonActive, setIsScrollButtonActive] = useState(false);
	const [hasUserScrolled, setHasUserScrolled] = useState(
		Boolean(selectedTime),
	);

	const { timeSlots } = useDvtPicker();
	const { name, summary } = product ?? {};

	useEffect(() => {
		trackEvent({
			eventName: SELECT_PAGE.PAGE_VIEWED,
		});

		if (isNewSelectPage) return;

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

	useEffect(() => {
		if (isScrollButtonActive && !hasUserScrolled && isNewSelectPage) {
			setHasUserScrolled(true);
		}
	}, [isScrollButtonActive, isNewSelectPage]);

	const getNextStage = () => {
		if (router.asPath.includes(`/${BOOKING_FLOW_SUBSTAGE.PAX}`)) {
			if (showCartPage) {
				return BOOKING_FLOW_STAGE.RECOMMENDATIONS;
			}

			return BOOKING_FLOW_STAGE.CHECKOUT;
		}

		return BOOKING_FLOW_STAGE.SELECT;
	};

	const getNextSubStage = () => {
		// TODO: Add this back once we have the preroperty selection flow on the new select page
		// if (isSelectGuidedTourTicketCta) {
		// 	return BOOKING_FLOW_SUBSTAGE.VARIANT;
		// }
		// const isSelectTimeCta =
		// 	isGuidedTourFlow(product) && subStage === '' && !isSingleTime;

		const subStage = router?.asPath
			?.split(`/${BOOKING_FLOW_STAGE.SELECT}/`)?.[1]
			?.split('?')
			.filter(e => e !== '/')[0];

		const isOpenDated = isTourGroupOpenDated(product);

		if (subStage === '' && timeSlots?.length !== 1) {
			return BOOKING_FLOW_SUBSTAGE.TIME;
		}

		if (router.asPath.includes(`/${BOOKING_FLOW_SUBSTAGE.PAX}`)) {
			return '';
		}

		if (router.asPath.includes(`/${BOOKING_FLOW_SUBSTAGE.TIME}`)) {
			return BOOKING_FLOW_SUBSTAGE.PAX;
		}

		return timeSlots?.length > 1 && !isOpenDated
			? BOOKING_FLOW_SUBSTAGE.TIME
			: BOOKING_FLOW_SUBSTAGE.PAX;
	};

	const nextRoute = getBookingFlowRoute({
		lang,
		stage: getNextStage(),
		subStage: getNextSubStage(),
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
	});

	const nextUrl = getBookingFlowUrl({
		id,
		lang,
		stage: getNextStage(),
		subStage: getNextSubStage(),
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
	});

	const primaryCollectionId = getPrimaryCollectionId(product);
	const primaryCategoryId = getPrimaryCategoryId(product);
	const primarySubCategoryId = getPrimarySubCategoryId(product);
	const primaryCollectionName = getPrimaryCollectionName(product);
	const primaryCategoryName = getPrimaryCategoryName(product);
	const primarySubCategoryName = getPrimarySubCategoryName(product);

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

		if (isNewSelectPage) return;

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
		const bottomBar = document.querySelector(
			'.bottom-bar-hoho',
		) as HTMLElement;
		if (nav) {
			nav.style.display = open ? 'none' : 'flex';
		}
		if (bottomBar) {
			bottomBar.style.display = open ? 'none' : 'block';
		}
	};

	return (
		<div
			className={css({
				paddingTop: isNewSelectPage ? '57px' : 0,
			})}
		>
			<HopOnHopOffHeader
				disableStickyHeader={isNewSelectPage}
				showHoHoExperimentV2={showHoHoExperimentV2}
			/>
			<Conditional if={!isNewSelectPage}>
				<HopOnHopOffBanner
					showHoHoExperimentV2={showHoHoExperimentV2}
				/>
			</Conditional>

			<Conditional if={isNewSelectPage}>
				<ScrollButton
					hasUserScrolled={hasUserScrolled}
					isScrollButtonActive={isScrollButtonActive}
					selectedTourId={selectedTourId}
				/>
				<TabContainer
					hasScrolled={isScrollButtonActive}
					setHasScrolled={setIsScrollButtonActive}
					name={name}
				/>
			</Conditional>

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
				isNewSelectPage={isNewSelectPage}
			/>

			<Conditional if={isNewSelectPage}>
				<UserReviewCards tgid={Number(id)} />
			</Conditional>

			<ContentSectionWrapper
				id='content-section-wrapper'
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				<Conditional if={!isNewSelectPage}>
					{showHoHoExperimentV2 ? (
						<div>
							<LP className={routesSectionHeading}>
								{strings.HOHO.ROUTES_SCHEDULES}
							</LP>
							{itineraryData?.length > 0 ? (
								<div
									className={css({
										'& div#espeon-itinerary-map-swipe-sheet-mweb':
											{
												position: 'static',
											},
										'& div#espeon-itinerary-stop-swipe-sheet-mweb':
											{
												position: 'fixed',
												bottom: 0,
												left: 0,
												width: '100vw',
												height: '100vh',
												zIndex: 1000001,
											},
									})}
								>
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
										isMobile
										isBot={false}
										isHohoItinerary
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
											subCategoryName:
												primarySubCategoryName,
											collectionId: primaryCollectionId,
											collectionName:
												primaryCollectionName,
											country,
											experienceName: product.name,
											tgid: product.id,
											pageType: 'Hop-On Hop-Off',
										}}
									/>
								</div>
							) : (
								<RoutesAndScheduleWrapper>
									<HtmlContent
										htmlContent={summary}
										disableTranslate
									/>
								</RoutesAndScheduleWrapper>
							)}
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
				</Conditional>
				<RenderOneOf
					positionalConditions={[!isNewSelectPage, !!isNewSelectPage]}
				>
					<HopOnHopOffDetailsSection
						tgid={Number(id)}
						showHoHoExperimentV2={showHoHoExperimentV2}
					/>
					<NewSelectPageDetailsSection
						tgid={Number(id)}
						showHoHoExperimentV2={showHoHoExperimentV2}
					/>
				</RenderOneOf>
				<RenderOneOf
					positionalConditions={[!isNewSelectPage, !!isNewSelectPage]}
				>
					<HopOnHopOffReviewsSection
						tgid={Number(id)}
						showHoHoExperimentV2={showHoHoExperimentV2}
					/>
					<DvtReviewsSection
						tgid={Number(id)}
						showHoHoExperimentV2={showHoHoExperimentV2}
					/>
				</RenderOneOf>
			</ContentSectionWrapper>

			<Conditional if={isCalendarOpen}>
				<CalendarContainer>
					<Calendar
						id={id}
						onClose={closeCalendar}
						changeQueryOnSelection={true}
						trackDateSelected={onCalendarDateSelected}
					/>
				</CalendarContainer>
			</Conditional>

			<Conditional
				if={
					(!isNewSelectPage &&
						!isPaxSelection &&
						!showHoHoExperimentV2) ||
					(isNewSelectPage && !selectedTourId)
				}
			>
				<BottomCta
					isNewSelectPage={isNewSelectPage}
					onProceedClicked={onProceedToCheckout}
				/>
			</Conditional>

			<SlideInAnimate
				in={
					(showHoHoExperimentV2 ||
						(isNewSelectPage && selectedTourId)) &&
					(!!selectedTourId ||
						(isNewSelectPage &&
							(isScrollButtonActive || selectedTourId)))
				}
				animateDurationInMS={300}
				enterTransitionDelayString='600ms'
				timingFunction='ease-in-out'
				additionalStyles={{
					position: 'fixed',
					bottom: 0,
					left: 0,
					right: 0,
					zIndex: 1000,
				}}
			>
				<HohoBottomBarWrapper>
					<BottomBar
						id={id}
						show={true}
						nextRoute={nextRoute}
						containerClassName='bottom-bar-hoho'
						nextUrl={nextUrl}
						drawerType={MWEB_DRAWER_TYPES.TIME_DRAWER}
						isOpenDated={false}
						isRevampExp={false}
						tourId={selectedTourId}
						onProceedToCheckout={onProceedToCheckout}
						isNewSelectPage={isNewSelectPage}
						showHoHoExperimentV2={showHoHoExperimentV2}
					/>
				</HohoBottomBarWrapper>
			</SlideInAnimate>

			<SelectionSwipesheets />
		</div>
	);
};

export default HopOnHopOffSelectScreenMobile;
