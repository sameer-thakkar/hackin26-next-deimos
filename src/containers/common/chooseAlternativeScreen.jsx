import React from 'react';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getFontDetailsByLabel, TextBlock } from '@headout/aer';
import {
	getBooking,
	getCalendarInventories,
	getItineraryProductId,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { confirmAlternateSlot, fetchItineraryDetails } from 'Thunks/itinerary';
import PageLoader from 'Components/common/pageLoader';
import DesktopTimeList from 'Containers/desktop/timeList';
import MobileTimeList from 'Containers/mobile/timeList';
import {
	doesTourHaveSingleTimeSlot,
	getDateWeekRange,
} from 'Utils/pricingUtils';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import ValidityStrip from 'Components/common/validityStrip';
import DateList from 'Components/common/dateListWrapper';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';
import TimeListWrapper from 'Containers/common/tourTimeList';
import PlatformUtils from 'Utils/platformUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import fonts from 'Static/typography/fonts';
import {
	bookingFlowPush,
	getFirstAvailableTimeInTourDate,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE, ORDER_STATUS_TYPES } from 'Constants/constants';
import { notify } from 'Components/common/notify';
import { fetchPricingForRange } from 'Thunks/pricing';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { getTicketValidityString } from 'Utils/productUtils';

const PageWrapper = styled.div`
	display: grid;
	grid-row-gap: 6rem;
	max-width: 120rem;
	margin: 18rem auto 6rem;

	@media (max-width: 768px) {
		padding: 0 3rem;
		grid-row-gap: 2rem;
		margin: 4rem 0 0;

		.date-list-wrapper {
			padding-left: 0;

			> div {
				padding-left: 0;

				> div {
					padding-left: 0;
				}
			}
		}
	}
`;

const Section = styled.div`
	display: grid;
	grid-row-gap: 3.2rem;
	max-width: 79.3rem;

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;

const SingleTourTimeList = styled.div`
	.single-time-slot-mode {
		margin: 0;
	}
`;

const ButtonWrapper = styled.div`
	@media (max-width: 768px) {
		width: 100%;
		position: fixed;
		display: grid;
		grid-auto-flow: column;
		grid-template-columns: 'none';
		bottom: 0;
		left: 0;
		background: ${colors.WHITE};
		padding: 1.4rem 2.4rem;
		box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	}
`;

const NextButton = styled.button`
	width: 40rem;
	padding: 1.2rem 0;
	border-radius: 4px;
	font-family: ${fonts.HALYARD.DISPLAY};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	background-color: ${props =>
		props.disabled ? colors.GREY.F0 : colors.PURPS};
	color: ${props => (props.disabled ? colors.GREY['88'] : colors.WHITE)};
	cursor: ${props => (props.disabled ? 'auto' : 'pointer')};

	@media (max-width: 768px) {
		width: 100%;
		padding: 1.5rem 0;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
`;

const ChooseAlternativePage = ({
	id,
	product,
	booking,
	pricing,
	inventoryData,
	params,
	fetchItineraryDetails,
	confirmAlternateSlot,
	isPriceFetchInProgress,
}) => {
	const { lang, piid, bookingId, token } = params;
	const [isPageReady, togglePageState] = React.useState(false);
	const [slotConfirmed, toggleConfirmationState] = React.useState(false);
	const dispatch = useDispatch();

	React.useEffect(() => {
		fetchItineraryDetails({
			lang,
			piid,
			callback: () => togglePageState(true),
			bookingId,
			microauthDetailsRequired: false,
		});
	}, [bookingId, fetchItineraryDetails, lang, piid]);

	React.useEffect(() => {
		if (!bookingId || !piid || !token) {
			notify.show(
				strings.CHOOSE_ALTERNATIVE.INVALID_LINK,
				'error',
				16000,
			);
		}
	}, [bookingId, piid, token]);

	const redirectToConfirmationPage = React.useCallback(
		() =>
			bookingFlowPush({
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
				key: piid,
			}),
		[piid],
	);

	React.useEffect(() => {
		if (!pricing || !booking) return;

		const {
			inventoryMapByDate,
			tourIds,
			inventoryMapByTourDate,
			sortedInventoryDates,
		} = pricing || {};
		let { selectedDate, selectedVariantId: variantId } = booking || {};
		let isInventoryDataAvailable = inventoryMapByDate?.[selectedDate];
		const isCombo = isComboVariant(pricing, variantId);

		if (isCombo) {
			tourIds.forEach(tourId => {
				const selectionState = getTourSelectionState(booking, tourId);
				const { selectedTourDate } = selectionState || {};

				// early return, date Selection for next tour in combo hasnt happened yet.
				if (!selectedTourDate) return;

				const isInventoryAvailable =
					inventoryMapByTourDate?.[tourId]?.[selectedTourDate];

				if (!isInventoryAvailable) {
					isInventoryDataAvailable = false;
					selectedDate = selectedTourDate;
				}
			});
		}

		if (selectedDate && !isInventoryDataAvailable) {
			const dateRange = getDateWeekRange({
				selectedDate,
				sortedInventoryDates,
			});
			dispatch(
				fetchPricingForRange({
					productId: id,
					variantId,
					lang: lang,
					selectedDate,
					...dateRange,
				}),
			);
		}
	}, [booking, pricing]);

	React.useEffect(() => {
		if (isPageReady && bookingId && booking) {
			const {
				itineraryDetails: { bookings },
			} = booking;
			const { status } = bookings.find(
				({ id }) => Number(id) === Number(bookingId),
			);
			if (
				status === ORDER_STATUS_TYPES.COMPLETED ||
				status === ORDER_STATUS_TYPES.CANCELLED
			) {
				redirectToConfirmationPage();
			}
		}
	}, [booking, bookingId, isPageReady, redirectToConfirmationPage]);

	const isMobile = React.useMemo(() => !PlatformUtils.isDesktop(), []);

	if (!isPageReady || !bookingId || !token || isPriceFetchInProgress)
		return <PageLoader />;

	const { sortedInventoryDatesByTour, inventoryMapByTourDate } = pricing;
	const { comboSelections, itineraryDetails } = booking;
	const { bookings } = itineraryDetails;
	const {
		inventoryLocalDate: originalDate,
		inventoryLocalTime: originalTime,
		tourId,
	} = bookings.find(({ id }) => Number(id) === Number(bookingId));
	const isCombo = bookings?.length > 1;

	const findTourEntry = () =>
		Object.entries(comboSelections)?.find(
			([_tourId, selections]) =>
				Number(selections.bookingId) === Number(bookingId),
		);

	const handleClick = () => {
		if (slotConfirmed) return;

		let date, time;
		if (isCombo) {
			const [_tourId, tourSelections] = findTourEntry();
			const { selectedTourDate, selectedTourTime } = tourSelections;
			date = selectedTourDate;
			time = selectedTourTime;
		} else {
			const { selectedDate, selectedTime } = booking;
			date = selectedDate;
			time = selectedTime;
		}

		if (date === originalDate && time === originalTime) {
			notify.show(strings.CHOOSE_ALTERNATIVE.INVALID_SLOT, 'error', 4000);
			return;
		}

		time = getFirstAvailableTimeInTourDate(pricing, tourId, date, time);
		const successCallback = () => {
			notify.show(
				strings.CHOOSE_ALTERNATIVE.SLOT_CHANGED,
				'success',
				8000,
			);
			redirectToConfirmationPage();
		};

		toggleConfirmationState(true);
		confirmAlternateSlot({
			bookingId,
			token,
			piid,
			date,
			time,
			successCallback,
			failureCallback: () => toggleConfirmationState(false),
		});
	};

	const renderComboPage = () => {
		const [tourId] = findTourEntry();
		const isSingleDate = sortedInventoryDatesByTour?.[tourId]?.length === 1;
		const isSingleTime = doesTourHaveSingleTimeSlot(
			inventoryMapByTourDate,
			tourId,
		);

		return (
			<>
				<TourDateListWrapper
					id={id}
					tourId={Number(tourId)}
					pricing={pricing}
				/>
				<Conditional if={!(isSingleDate && isSingleTime)}>
					<TimeListWrapper id={id} tourId={Number(tourId)} />
				</Conditional>
			</>
		);
	};

	const renderNonComboPage = () => {
		const { selectedTourId: tourId } = booking;
		const { ticketValidity } = product;
		const validityString = getTicketValidityString({ ticketValidity });
		const isSingleDate = sortedInventoryDatesByTour?.[tourId]?.length === 1;
		const isSingleTime = doesTourHaveSingleTimeSlot(
			inventoryMapByTourDate,
			tourId,
		);

		return (
			<>
				<Section>
					<TextBlock
						as='div'
						color={colors.GREY_DS.G2}
						className='block'
						typeSetLabel={TYPE_LABELS.HEADING_SMALL}
					>
						{isSingleTime && isSingleDate
							? strings.VP_TITLE_DATE
							: strings.VP_TITLE_SELECT_DATE}
					</TextBlock>
					<Conditional if={validityString}>
						<ValidityStrip
							validity={validityString}
							isSelectScreen
						/>
					</Conditional>
					<DateList
						inventoryData={inventoryData}
						id={id}
						lang={lang}
						hidePrice
						isAltFlow
					/>
				</Section>
				<Conditional if={!(isSingleDate && isSingleTime)}>
					{isMobile ? (
						<SingleTourTimeList>
							<MobileTimeList id={id} tourId={tourId} />
						</SingleTourTimeList>
					) : (
						<Section>
							<DesktopTimeList
								id={id}
								tourId={tourId}
								isMultiTourSingleAvailability={false}
								disableScroll
							/>
						</Section>
					)}
				</Conditional>
			</>
		);
	};

	return (
		<>
			<PageWrapper>
				{isCombo ? renderComboPage() : renderNonComboPage()}
				<ButtonWrapper>
					<NextButton
						data-qa-marker='next-button'
						onClick={handleClick}
						disabled={slotConfirmed}
					>
						{capitalizeFirstLetter(
							strings.BROADWAY_SELECT.BUTTON_CONFIRM?.toLowerCase(),
						)}
					</NextButton>
				</ButtonWrapper>
			</PageWrapper>
		</>
	);
};

export const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const id = getItineraryProductId(state, query.piid);

	return {
		id,
		params: query,
		location: getLocationObjectFromRouter(query, pathname, asPath),
		booking: getBooking(state, id),
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		inventoryData: getCalendarInventories(state, id),
		isPriceFetchInProgress: getPriceFetchingStatus(state, id),
	};
};

export const mapDispatchToProps = {
	fetchItineraryDetails,
	confirmAlternateSlot,
};

const ChooseAlternativeScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(ChooseAlternativePage),
);

export default ChooseAlternativeScreen;
