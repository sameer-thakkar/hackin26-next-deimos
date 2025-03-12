import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { Box } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer/src/constants/colors';
import { css } from '@headout/pixie/css';

import Calendar from 'Containers/common/calendar';
import HopOnHopOffContentSection from 'Containers/desktop/hopOnHopOff/contentSection';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import HopOnHopOffBanner from 'Components/common/hopOnHopOff/banner';
import HopOnHopOffHeader from 'Components/common/hopOnHopOff/header';
import {
	BookingItineraryCard,
	BookingItineraryCardContainer,
} from 'Components/desktop/bookingItineraryCard/bookingItineraryCard';
import { BannerContainer } from 'Components/desktop/bookingItineraryCard/components/banner';
import { Container } from 'Components/desktop/bookingItineraryCard/components/selection';

import { trackEvent, trackSectionViewedEvent } from 'Utils/analytics';
import { getBookingFlowRoutes } from 'Utils/bookingFlowUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import {
	getCurrentCityTimeZone,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getDateFromUrl } from 'Utils/urlUtils';

import { setBookingDate, setBookingSlot } from 'Actions/booking';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, QUERY_PARAM } from 'Constants/constants';

const DvtPickerContainer = styled.div`
	position: sticky;
	top: 6.25rem;
	margin-top: -4rem;
	left: 100%;
	min-width: 25rem;
	max-width: 25rem;
	z-index: 1;
	align-self: flex-start;
	margin-right: -1.5rem;

	${BannerContainer} {
		margin-bottom: 1rem;
	}

	${Container} {
		margin-bottom: 1.25rem;
		padding-left: 1.25rem;
		padding-right: 1.25rem;
	}

	${BookingItineraryCardContainer} {
		box-shadow: 0px 1px 8px 0px #1111110d;
	}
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

interface HopOnHopOffSelectScreenProps {
	showHoHoExperimentV2: boolean;
	showHopOnHopOffRevampExperiment: boolean;
}

const HopOnHopOffSelectScreen = ({
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
}: HopOnHopOffSelectScreenProps) => {
	const { query, push } = useRouter();
	const { id, lang } = query;

	const product = useSelector(state => getProduct(state, id));
	const pricing = useSelector(state => getPricing(state, id));
	const timezone = useSelector(state => getCurrentCityTimeZone(state));
	const dispatch = useDispatch();
	const [scrolledToTop, setScrolledToTop] = useState(true);
	const [shouldShowErrorWhenNoSelection, setShouldShowErrorWhenNoSelection] =
		useState(false);

	const { selectedTourId, selectedVariantId, selectedTime } = useDvtPicker();

	const { name, id: productID } = product ?? {};
	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		useState(false);

	const [isCalendarOpen, setIsCalendarOpen] = useState(false);

	useEffect(() => {
		trackEvent({
			eventName: SELECT_PAGE.PAGE_VIEWED,
		});

		trackSectionViewedEvent([
			'Selection',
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

	const onCalendarDateSelected = ({ date }: { date: string }) => {
		setShouldShowErrorWhenNoSelection(false);

		dispatch(
			setBookingSlot({
				id,
				pricing,
				time: null,
				fallbackToBookingTime: false,
				tourId: Number(selectedTourId),
			}),
		);
		dispatch(setBookingDate({ id, date }));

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

	const handleNextClick = (
		from:
			| 'Booking Itinerary Card'
			| 'Tour Selection Bar' = 'Booking Itinerary Card',
	) => {
		trackEvent({
			eventName: 'Select Page CTA Clicked',
			label: 'Next',
			from,
		});

		if (!selectedVariantId) {
			scrollToTour();
			return setShouldShowErrorWhenNoSelection(true);
		}

		if (!selectedTime) {
			scrollToTour();
			return toggleHighlightTimeSelection(true);
		}

		const {
			calculatedRoute: checkoutLink,
			calculatedPagesRoute: checkoutRoute,
			// @ts-expect-error TS(2345): Argument of type '{ id: any; lang: string | string... Remove this comment to see the full error message
		} = getBookingFlowRoutes({
			id,
			lang,
			query: {
				...query,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				[QUERY_PARAM.DATE]: getDateFromUrl(window.location),
			},
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
		});
		push(checkoutRoute, checkoutLink);
	};

	const onSectionViewed = useCallback(() => {
		if (scrolledToTop) {
			setScrolledToTop(false);
		}
	}, [scrolledToTop]);

	const scrollToTour = () => {
		const tourElement = document.getElementById(
			`Selections-scrollable-section`,
		);
		const bannerHeader = document.getElementById('hoho-banner');
		const bannerHeaderHeight =
			bannerHeader?.getBoundingClientRect()?.height ?? (0 as number);
		const top = bannerHeaderHeight + 68 - 52; // 68 is top header height and 52 is height of sticky header

		if (tourElement) {
			window.scrollTo({
				top: top,
				behavior: 'smooth',
			});
			setScrolledToTop(prev => !prev);
		}
	};

	const unchosenTourDateIndexes: number[] = [];

	const isLiveInventoryCheckInProgress = false;

	return (
		<Box
			className={css({
				overflowX: 'clip',
			})}
		>
			<HopOnHopOffHeader
				showHoHoExperimentV2
				showHopOnHopOffRevampExperiment={
					showHopOnHopOffRevampExperiment
				}
			/>
			<HopOnHopOffBanner
				showHoHoExperimentV2={false}
				showHopOnHopOffRevampExperiment
			/>

			<SelectPageWrapper>
				<DvtPickerContainer>
					<BookingItineraryCard
						shouldSkipFetchBreakup
						id={productID}
						bannerVariant='textual'
						onBookNowClick={() =>
							handleNextClick('Booking Itinerary Card')
						}
						bookButtonText={strings.NEXT}
						isOnSelectPage
						bookingStatus={''}
						minNumberofPax={0}
						showPriceChangeStrip={false}
						scrollToTour={scrollToTour}
						unchosenTourDateIndexes={unchosenTourDateIndexes}
						clickToActionLoadingState={
							isLiveInventoryCheckInProgress
						}
						summaryVariant='onlyPrice'
						showDefaultVariantWhenNoSelection
						isEditButtonHyperLink={false}
						onEditButtonClick={scrollToTour}
					/>
				</DvtPickerContainer>
				<HopOnHopOffContentSection
					showHoHoExperimentV2={showHoHoExperimentV2}
					showErrorWhenNoVariantSelection={
						shouldShowErrorWhenNoSelection
					}
					onVariantSelect={() => {
						setShouldShowErrorWhenNoSelection(false);
					}}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
					openCalendar={openCalendar}
					handleNextClick={handleNextClick}
					highlightTimeSelection={highlightTimeSelection}
					toggleHighlightTimeSelection={toggleHighlightTimeSelection}
					onSectionViewed={onSectionViewed}
				/>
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
		</Box>
	);
};

export default HopOnHopOffSelectScreen;
