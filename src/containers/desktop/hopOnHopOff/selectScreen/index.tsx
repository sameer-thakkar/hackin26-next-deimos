import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Box } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer/src/constants/colors';
import { css } from '@headout/pixie/css';

import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import ContentSection from 'Containers/desktop/hopOnHopOff/contentSection';

import Conditional from 'Components/common/conditional';
import TabContainer from 'Components/common/hopOnHopOff/tabsSection';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import {
	BookingItineraryCard,
	BookingItineraryCardContainer,
} from 'Components/desktop/bookingItineraryCard/bookingItineraryCard';
import { BannerContainer } from 'Components/desktop/bookingItineraryCard/components/banner';
import { Container } from 'Components/desktop/bookingItineraryCard/components/selection';
import { scrollToSelectPageSection } from 'Components/desktop/bookingItineraryCard/utils';
import { ScrollButton } from 'Components/mobile/newSelectPage/scrollButton';

import { useDvtCheckoutRouting } from 'Hooks/useDvtCheckoutRouting';
import { useDvtPicker } from 'Hooks/useDvtPicker';
import { trackEvent, trackSectionViewedEvent } from 'Utils/analytics';
import { isHeadoutHost } from 'Utils/hostUtils';
import { isFilterPropertiesFlow, isGuidedTourFlow } from 'Utils/productUtils';
import { getBooking, getHost, getProduct } from 'Utils/stateUtils';

import { SELECT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const DvtPickerContainer = styled.div<{ $isHeadoutHost?: boolean }>`
	position: sticky;
	top: ${({ $isHeadoutHost }) => ($isHeadoutHost ? '1.5rem' : '68px')};
	margin-top: 1.5rem;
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
		flex-direction: column;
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

const HopOnHopOffSelectScreen = () => {
	const { query } = useRouter();
	const { id } = query;

	const { product, host, filterValue } = useSelector(state => ({
		product: getProduct(state, id),
		host: getHost(state),
		filterValue: getBooking(state, id)?.filterValue,
	}));
	const [scrolledToTop, setScrolledToTop] = useState(true);
	const [shouldShowErrorWhenNoSelection, setShouldShowErrorWhenNoSelection] =
		useState(false);

	const [hasUserScrolled, setHasUserScrolled] = useState(false);

	const { selectedDate, selectedTourId, selectedTime } = useDvtPicker();

	const { name, id: productID } = product ?? {};
	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		useState(false);

	useEffect(() => {
		toggleHighlightTimeSelection(false);
		setShouldShowErrorWhenNoSelection(false);
	}, [selectedDate, selectedTourId]);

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
		]);
	}, []);

	// Handle post-back scroll targets set before navigating here
	useEffect(() => {
		try {
			const targetId = sessionStorage.getItem('scroll:afterBack');
			if (!targetId) return;
			sessionStorage.removeItem('scroll:afterBack');

			const attemptScroll = () => {
				scrollToSelectPageSection({
					elementSelector: targetId as
						| '.time-slot-section'
						| '#desktop-variant-selector'
						| '#desktop-filter-selector'
						| null,
					host,
				});
			};

			// start after first paint
			setTimeout(attemptScroll, 0);
		} catch {
			void 0;
		}
	}, []);

	const onSectionViewed = useCallback(() => {
		if (scrolledToTop) {
			setScrolledToTop(false);
		}
	}, [scrolledToTop]);

	const scrollToTour = () => {
		const tourElement = document.getElementById(`Options`);
		const top = 68 - 52; // 68 is top header height and 52 is height of sticky header

		if (tourElement) {
			window.scrollTo({
				top: top,
				behavior: 'smooth',
			});
			setScrolledToTop(prev => !prev);
		}
	};

	const unchosenTourDateIndexes: number[] = [];

	const [isScrollButtonActive, setIsScrollButtonActive] = useState(false);

	useEffect(() => {
		if (isScrollButtonActive && !hasUserScrolled) {
			setHasUserScrolled(true);
		}
	}, [isScrollButtonActive]);

	const getBookButtonText = () => {
		if (isFilterPropertiesFlow(product) && !filterValue)
			return strings.SELECT_OPTION;
		if (isGuidedTourFlow(product) && !filterValue)
			return strings.SELECT_PREFERRED_LANGUAGE;
		if (!selectedTourId) return strings.SELECT_OPTION;
		if (!selectedTime) return strings.SELECT_TIME;
		return strings.NEXT;
	};

	const {
		onCheckoutClick,
		onLiveInventoryModalClose,
		showLiveInventoryPopup,
		isLiveInventoryCheckInProgress,
	} = useDvtCheckoutRouting({
		id: id as string,
		scrollToTour,
		setShouldShowErrorWhenNoSelection,
		toggleHighlightTimeSelection,
	});

	return (
		<Box
			className={css({
				overflowX: 'clip',
			})}
		>
			<BookingFlowHeader isStickyHeader={false} />
			<Conditional if={!isHeadoutHost(host)}>
				<ScrollButton hasUserScrolled={hasUserScrolled} />
				<TabContainer
					hasScrolled={isScrollButtonActive}
					setHasScrolled={setIsScrollButtonActive}
					name={name}
				/>
			</Conditional>
			<SelectPageWrapper>
				<DvtPickerContainer $isHeadoutHost={isHeadoutHost(host)}>
					<BookingItineraryCard
						shouldSkipFetchBreakup
						id={productID}
						bannerVariant='textual'
						onBookNowClick={() =>
							onCheckoutClick('Booking Itinerary Card')
						}
						bookButtonText={getBookButtonText()}
						isOnSelectPage
						bookingStatus={''}
						minNumberofPax={0}
						scrollToTour={scrollToTour}
						unchosenTourDateIndexes={unchosenTourDateIndexes}
						clickToActionLoadingState={false}
						summaryVariant='onlyPrice'
						showDefaultVariantWhenNoSelection
						isEditButtonHyperLink={false}
					/>
				</DvtPickerContainer>
				<Conditional if={showLiveInventoryPopup}>
					<LiveInventoryModal
						onClick={onLiveInventoryModalClose}
						onClose={onLiveInventoryModalClose}
					/>
				</Conditional>
				<ContentSection
					showErrorWhenNoVariantSelection={
						shouldShowErrorWhenNoSelection
					}
					onVariantSelect={() => {
						setShouldShowErrorWhenNoSelection(false);
					}}
					handleNextClick={() =>
						onCheckoutClick('Tour Selection Bar')
					}
					highlightTimeSelection={highlightTimeSelection}
					toggleHighlightTimeSelection={toggleHighlightTimeSelection}
					onSectionViewed={onSectionViewed}
					clickToActionLoadingState={isLiveInventoryCheckInProgress}
				/>
			</SelectPageWrapper>
		</Box>
	);
};

export default HopOnHopOffSelectScreen;
