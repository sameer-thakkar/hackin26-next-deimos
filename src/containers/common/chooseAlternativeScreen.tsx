import React from 'react';
import { connect, useDispatch } from 'react-redux';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, TextBlock } from '@headout/aer';
import { Sheet } from '@headout/fresh-aer';

import TimeListWrapper from 'Containers/common/tourTimeList';
import DesktopTimeList from 'Containers/desktop/timeList';
import MobileTimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import DateList from 'Components/common/dateListWrapper';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { CalendarIcon, ClockIcon } from 'Assets/svg/bookingPage';
import { RightArrowIconSvg } from 'Assets/svg/product';

import {
	bookingFlowPush,
	getFirstAvailableTimeInTourDate,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { getTourSelectionState } from 'Utils/bookingUtils';
import dayjs from 'Utils/dayjsUtil';
import PlatformUtils from 'Utils/platformUtils';
import {
	doesTourHaveSingleTimeSlot,
	getDateWeekRange,
} from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getItineraryProductId,
	getPriceFetchingStatus,
	getPricing,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import {
	confirmAlternateSlot,
	fetchItineraryDetails,
	rescheduleBooking,
} from 'Thunks/itinerary';
import { fetchPricingForRange } from 'Thunks/pricing';

import { BOOKING_FLOW_STAGE, ORDER_STATUS_TYPES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Lottie = dynamic(() =>
	import('@headout/aqua').then(module => module.Lottie),
);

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
	border-radius: 8px;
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

const SheetHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	padding: 2rem 2.4rem 1.6rem 2.4rem;

	@media (max-width: 768px) {
		padding: 1.6rem 2.4rem;
	}
`;

const SheetParagraphText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	margin: 1.6rem 2.4rem 2.4rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const Divider = styled.div`
	border: 1px solid #e2e2e2;
	margin: 0 2.4rem;
	height: 1px;
`;

const SheetDateWrapper = styled.div`
	margin: 0 2.4rem;
`;

const SheetOldDateTime = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	color: ${colors.GREY_DS.G4};
	margin: 0 0.65rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
`;

const SheetNewDateTime = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	color: ${colors.GREY_DS.G2};
	margin: 0 0.4rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
`;

const SheetDate = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-bottom: 1.6rem;
`;

const ChevronIconContainer = styled.div`
	margin-top: 2px;
	margin-right: 2px;
`;

const SheetWrapperContent = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	overflow-y: scroll;
`;

const SheetBottomBar = styled.div`
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	padding: 1.6rem 2.4rem;
	background-color: white;
`;

const LottieContainer = styled.div`
	aspect-ratio: 1;
	align-self: center;

	@media (min-width: 768px) {
		margin-top: -4rem;
	}

	@media (min-height: 670px) and (max-height: 870px) {
		height: 30rem;
		width: 30rem;
	}

	@media (max-height: 670px) {
		height: 20rem;
		width: 20rem;
	}
`;

const ChooseAlternativePage = ({
	id,
	booking,
	pricing,
	inventoryData,
	params,
	fetchItineraryDetails,
	confirmAlternateSlot,
	rescheduleBooking,
	isPriceFetchInProgress,
}: any) => {
	const {
		lang,
		piid,
		bookingId,
		token,
		isRescheduleFlow = 'false',
		email,
	} = params;
	const [isPageReady, togglePageState] = React.useState(false);
	const [slotConfirmed, toggleConfirmationState] = React.useState(false);
	const [selectedDateForUi, setSelectedDateForUi] = React.useState('');
	const [selectedTimeForUi, setSelectedtimeForUi] = React.useState('');
	const dispatch = useDispatch();

	const sheetRef = React.useRef(null);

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

	const redirectToBookingDetails = React.useCallback(() => {
		const bookingDetailsUrl = `/manage-booking/${bookingId}/?emailId=${email}`;

		// Router push is not loading the header for some reason. Hence using window.location. Router push is a fallback here
		if (typeof window !== 'undefined') {
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type '(string |... Remove this comment to see the full error message
			window.location = bookingDetailsUrl;
		} else {
			Router.push(bookingDetailsUrl);
		}
	}, [bookingId, email]);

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
			tourIds.forEach((tourId: any) => {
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
				// @ts-expect-error TS(2345): Argument of type '{ fromDate?: undefined; toDate?:... Remove this comment to see the full error message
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
				({ id }: any) => Number(id) === Number(bookingId),
			);
			if (
				(status === ORDER_STATUS_TYPES.COMPLETED ||
					status === ORDER_STATUS_TYPES.CANCELLED) &&
				!JSON.parse(isRescheduleFlow)
			) {
				redirectToConfirmationPage();
			}
		}
	}, [
		booking,
		bookingId,
		isPageReady,
		isRescheduleFlow,
		redirectToConfirmationPage,
	]);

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
		// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	} = bookings.find(({ id }) => Number(id) === Number(bookingId));
	const isCombo = bookings?.length > 1;

	const findTourEntry = () =>
		Object.entries(comboSelections)?.find(
			([_tourId, selections]) =>
				Number((selections as any).bookingId) === Number(bookingId),
		);

	const handleClick = () => {
		if (slotConfirmed) return;

		let date, time;
		if (isCombo) {
			// @ts-expect-error TS(2461): Type '[string, unknown] | undefined' is not an arr... Remove this comment to see the full error message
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
			notify.show(
				strings.CHOOSE_ALTERNATIVE.PLEASE_SELECT_VALID_SLOT,
				'error',
				4000,
			);
			return;
		}

		time = getFirstAvailableTimeInTourDate(pricing, tourId, date, time);

		setSelectedDateForUi(date);
		setSelectedtimeForUi(time);

		const successCallback = () => {
			notify.show(
				strings.CHOOSE_ALTERNATIVE.SLOT_UPDATED_SUCCESS,
				'success',
				8000,
			);

			if (JSON.parse(isRescheduleFlow)) {
				// @ts-expect-error TS(2531): Object is possibly 'null'.
				sheetRef?.current.open();
				return;
			}

			redirectToConfirmationPage();
		};

		toggleConfirmationState(true);

		if (JSON.parse(isRescheduleFlow)) {
			rescheduleBooking({
				bookingId,
				email,
				date,
				time,
				successCallback,
				failureCallback: () => toggleConfirmationState(false),
			});
		} else {
			confirmAlternateSlot({
				bookingId,
				token,
				piid,
				date,
				time,
				successCallback,
				failureCallback: () => toggleConfirmationState(false),
			});
		}
	};

	const renderComboPage = () => {
		// @ts-expect-error TS(2461): Type '[string, unknown] | undefined' is not an arr... Remove this comment to see the full error message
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
					{/* @ts-expect-error TS(2739): Type '{ inventoryData: any; id: any; lang: any; hi... Remove this comment to see the full error message */}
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
			<Sheet
				ref={sheetRef}
				shouldCloseOnPressOutside={false}
				mobileHeightPercentage='80%'
			>
				<SheetWrapperContent>
					<SheetHeading>
						{strings.RESCHEDULE_PAGE.RESCHEDULE_IN_PROGRESS}
					</SheetHeading>
					<Divider />
					<SheetParagraphText>
						{
							strings.RESCHEDULE_PAGE
								.RESCHEDULE_IN_PROGRESS_PARAGRAPH
						}
					</SheetParagraphText>

					<SheetDateWrapper>
						<SheetDate>
							<CalendarIcon color='#444' />
							<SheetOldDateTime>
								{dayjs(originalDate).format('MMM DD')}
							</SheetOldDateTime>
							<ChevronIconContainer>
								<RightArrowIconSvg width={12} height={12} />
							</ChevronIconContainer>
							<SheetNewDateTime>
								{dayjs(selectedDateForUi).format('MMM DD')}
							</SheetNewDateTime>
						</SheetDate>
						<SheetDate>
							<ClockIcon />
							<SheetOldDateTime>
								{dayjs(
									`${originalDate}T${originalTime}`,
								).format('hh:mm A')}
							</SheetOldDateTime>
							<ChevronIconContainer>
								<RightArrowIconSvg width={12} height={12} />
							</ChevronIconContainer>
							<SheetNewDateTime>
								{dayjs(
									`${selectedDateForUi}T${selectedTimeForUi}`,
								).format('hh:mm A')}
							</SheetNewDateTime>
						</SheetDate>
					</SheetDateWrapper>

					<LottieContainer>
						<Lottie
							autoplay
							loop
							source={require('Static/lottie/rescheduleInProgressLottie.json')}
							webProps={{
								width: 100,
								height: 100,
							}}
						/>
					</LottieContainer>
				</SheetWrapperContent>
				<SheetBottomBar>
					<NextButton onClick={redirectToBookingDetails}>
						{strings.RESCHEDULE_PAGE.RESCHEDULE_SHEET_CTA}
					</NextButton>
				</SheetBottomBar>
			</Sheet>
		</>
	);
};

export const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const id = getItineraryProductId(state, query.piid);

	return {
		id,
		params: query,
		location: getLocationObjectFromRouter(query, pathname, asPath),
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		inventoryData: getCalendarInventories(state, id),
		isPriceFetchInProgress: getPriceFetchingStatus(state, id),
	};
};

export const mapDispatchToProps = {
	fetchItineraryDetails,
	confirmAlternateSlot,
	rescheduleBooking,
};

const ChooseAlternativeScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(ChooseAlternativePage),
);

export default ChooseAlternativeScreen;
