import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
// eslint-disable-next-line import/no-named-as-default
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';
import { Sheet } from '@headout/fresh-aer';

import TimeListWrapper from 'Containers/common/tourTimeList';
import DesktopTimeList from 'Containers/desktop/TimeList/timeList';
import MobileTimeList from 'Containers/mobile/timeList';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import DateList from 'Components/common/dateListWrapper';
import { notify } from 'Components/common/notify';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { CalendarIcon, ClockIcon } from 'Assets/svg/bookingPage';
import { RightArrowIconSvg } from 'Assets/svg/product';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getFirstAvailableTimeInTourDate,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { isPastDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import PlatformUtils from 'Utils/platformUtils';
import {
	doesTourHaveSingleTimeSlot,
	getDateWeekRange,
} from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentCityTimeZone,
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
import { setBookingDate, setBookingTime } from 'Actions/booking';
import { removeDateFromInventory } from 'Actions/calendar';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, ORDER_STATUS_TYPES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Lottie = dynamic(
	() =>
		import(/* webpackChunkName: "lottie" */ '@headout/aqua').then(
			module => module.Lottie,
		),
	{ ssr: false },
);

const PageWrapper = styled.div`
	display: grid;
	grid-row-gap: 3.75rem;
	max-width: 75rem;
	margin: 3rem auto 3.75rem;

	@media (max-width: 768px) {
		padding: 0 1.875rem;
		grid-row-gap: 1.25rem;
		margin: 2.5rem 0 0;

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
	grid-row-gap: 2rem;
	max-width: 49.5rem;

	.calendar-main-wrapper {
		z-index: 9999;
	}

	.core-dropdown .list-wrapper {
		z-index: 0;
	}

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}

	@media (max-width: 768px) {
		.date-list-wrapper {
			margin-inline: -1.875rem;
			padding-left: 1.875rem;
		}
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 61.9531rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 55.0688rem;
	}
`;

const SingleTourTimeList = styled.div`
	.single-time-slot-mode {
		margin: 0;
	}
`;

const ButtonWrapper = styled.div`
	background-color: ${colors.BRAND_COLORS.WHITE};
	z-index: 1;
	@media (max-width: 768px) {
		width: 100%;
		position: fixed;
		display: grid;
		grid-auto-flow: column;
		grid-template-columns: 'none';
		bottom: 0;
		left: 0;
		background: ${colors.WHITE};
		padding: 0.875rem 1.5rem;
		box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	}
`;

const buttonStyles = {
	root: {
		width: '25rem',
		'@media (max-width: 768px)': {
			width: '100%',
		},
	},
};

const SheetHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	padding: 1.25rem 1.5rem 1rem 1.5rem;

	@media (max-width: 768px) {
		padding: 1rem 1.5rem;
	}
`;

const SheetParagraphText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	margin: 1rem 1.5rem 1.5rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const Divider = styled.div`
	border: 1px solid #e2e2e2;
	margin: 0 1.5rem;
	height: 1px;
`;

const SheetDateWrapper = styled.div`
	margin: 0 1.5rem;
`;

const SheetOldDateTime = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	color: ${colors.GREY_DS.G4};
	margin: 0 0.4063rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
`;

const SheetNewDateTime = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	color: ${colors.GREY_DS.G2};
	margin: 0 0.25rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
`;

const SheetDate = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-bottom: 1rem;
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
	padding: 1rem 1.5rem;
	background-color: white;
`;

const LottieContainer = styled.div`
	aspect-ratio: 1;
	align-self: center;

	@media (min-width: 768px) {
		margin-top: -2.5rem;
	}

	@media (min-height: 670px) and (max-height: 870px) {
		height: 18.75rem;
		width: 18.75rem;
	}

	@media (max-height: 670px) {
		height: 12.5rem;
		width: 12.5rem;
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
	const [isPageReady, togglePageState] = useState(false);
	const [slotConfirmed, toggleConfirmationState] = useState(false);
	const [selectedDateForUi, setSelectedDateForUi] = useState('');
	const [selectedTimeForUi, setSelectedtimeForUi] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const dispatch = useDispatch();
	const { timeZone } = useSelector(state => {
		const timeZone = getCurrentCityTimeZone(state);

		return { timeZone };
	});

	const sheetRef = useRef(null);

	useEffect(() => {
		fetchItineraryDetails({
			lang,
			piid,
			callback: () => togglePageState(true),
			bookingId,
		});
	}, [bookingId, fetchItineraryDetails, lang, piid]);

	useEffect(() => {
		if (!bookingId || !piid || !token) {
			notify.show(
				strings.CHOOSE_ALTERNATIVE.INVALID_LINK,
				'error',
				16000,
			);
		}
	}, [bookingId, piid, token]);

	const redirectToConfirmationPage = useCallback(
		() =>
			bookingFlowPush({
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
				key: piid,
			}),
		[piid],
	);

	const redirectToBookingDetails = useCallback(() => {
		const bookingDetailsUrl = `/manage-booking/${bookingId}/?emailId=${email}`;

		// Router push is not loading the header for some reason. Hence using window.location. Router push is a fallback here
		if (typeof window !== 'undefined') {
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type '(string |... Remove this comment to see the full error message
			window.location = bookingDetailsUrl;
		} else {
			Router.push(bookingDetailsUrl);
		}
	}, [bookingId, email]);

	useEffect(() => {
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
			if (isPastDate(selectedDate, timeZone)) {
				const { sortedInventoryDates } = inventoryData;
				selectedDate = sortedInventoryDates[0];
			}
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
	}, [booking, pricing, timeZone]);

	useEffect(() => {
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

	const isMobile = useMemo(() => !PlatformUtils.isDesktop(), []);

	if (!isPageReady || !bookingId || !token || isPriceFetchInProgress)
		return <BrandLoader isLoading />;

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
			setIsLoading(false);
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
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.RESCHEDULE_PAGE.SUCCESS_RESCHEDULING,
				bookingId,
				email,
				date,
				time,
				originalDate,
				originalTime,
			});

			redirectToConfirmationPage();
		};

		const failureCallback = () => {
			setIsLoading(false);
			// First try to find next available time slot for the same date
			const currentDateInventory =
				inventoryMapByTourDate?.[tourId]?.[date] || [];
			const currentTimeIndex = currentDateInventory.findIndex(
				(slot: { startTime: string }) => slot.startTime === time,
			);

			// Remove the failed time slot from pricing inventory
			if (currentTimeIndex !== -1) {
				const updatedInventory = [...currentDateInventory];
				updatedInventory.splice(currentTimeIndex, 1);
				inventoryMapByTourDate[tourId][date] = updatedInventory;

				// Update the Redux store with the new inventory
				dispatch({
					type: 'UPDATE_INVENTORY',
					payload: {
						id,
						inventoryMapByTourDate: { ...inventoryMapByTourDate },
					},
				});
			}

			if (
				currentTimeIndex !== -1 &&
				currentTimeIndex < currentDateInventory.length - 1
			) {
				// There is a next time slot available for the same date
				const nextTimeSlot = currentDateInventory[currentTimeIndex + 1];

				if (!isCombo) {
					// Update the booking time to the next available slot
					dispatch(
						setBookingTime({ id, time: nextTimeSlot.startTime }),
					);
				}
				toggleConfirmationState(false);
				notify.show(
					strings.CHOOSE_ALTERNATIVE.TIME_NOT_AVAILABLE,
					'error',
					4000,
				);
				return;
			}

			// If no next time slot available, remove the date and find next available date
			const availableDates = Object.keys(
				inventoryData?.inventoryMap || {},
			).sort();
			const nextAvailableDate = availableDates.find(d => d > date);

			if (nextAvailableDate) {
				const nextAvailableTime = getFirstAvailableTimeInTourDate(
					pricing,
					tourId,
					nextAvailableDate,
					time,
				);
				if (!isCombo) {
					dispatch(setBookingDate({ id, date: nextAvailableDate }));
					dispatch(setBookingTime({ id, time: nextAvailableTime }));
				}
			} else {
				// If no next date available, clear the booking time
				if (!isCombo) {
					dispatch(setBookingTime({ id, time: null }));
				}
			}
			dispatch(removeDateFromInventory({ id, date }));
			toggleConfirmationState(false);
			notify.show(
				strings.CHOOSE_ALTERNATIVE.DATE_NOT_AVAILABLE,
				'error',
				4000,
			);
			trackEvent({
				eventName: ANALYTICS_EVENTS.RESCHEDULE_PAGE.ERROR_RESCHEDULING,
				bookingId,
				email,
				date,
				time,
				originalDate,
				originalTime,
			});
		};

		toggleConfirmationState(true);
		setIsLoading(true);

		if (JSON.parse(isRescheduleFlow)) {
			rescheduleBooking({
				bookingId,
				email,
				date,
				time,
				successCallback,
				failureCallback,
			});
		} else {
			confirmAlternateSlot({
				bookingId,
				token,
				piid,
				date,
				time,
				successCallback,
				failureCallback,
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
					<DateList
						inventoryData={inventoryData}
						id={id}
						lang={lang}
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
								isMultiVariantSingleAvailability={false}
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
					<Button
						as='button'
						size='medium'
						btnType='primary'
						primaryText={capitalizeFirstLetter(
							strings.BROADWAY_SELECT.BUTTON_CONFIRM?.toLowerCase(),
						)}
						onClick={handleClick}
						disabled={slotConfirmed}
						data-qa-marker='next-button'
						overrideStyles={buttonStyles}
						state={isLoading ? 'loading' : 'default'}
					/>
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
					<Button
						as='button'
						size='medium'
						btnType='primary'
						primaryText={
							strings.RESCHEDULE_PAGE.RESCHEDULE_SHEET_CTA
						}
						onClick={redirectToBookingDetails}
						overrideStyles={buttonStyles}
					/>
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
