/* eslint-disable react-hooks/exhaustive-deps */
import React, {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Button } from '@headout/eevee';

import Calendar from 'Containers/common/calendar';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import BroadwayBottombar from 'Components/common/broadway/bottombar';
import BroadwaySvg from 'Components/common/broadway/broadwaySvg';
import { BroadwaySeatmapSelector } from 'Components/common/broadwaySeatmapSelector';
import Conditional from 'Components/common/conditional';
import { ServiceFeesSubtext } from 'Components/common/serviceFeesSubtext';
import BroadwayDateTimeSelectionDrawer from 'Components/mobile/seatmapDateTimeSelectionDrawer/broadway';

import { SmallCalendarSVG, UsersSVG } from 'Assets/svg/broadway';
import { FieldCheveron } from 'Assets/svg/cheveron';
import { SmallCalendar } from 'Assets/svg/smallCalendar';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getDefaultPaxType,
	getSortedTourSlotsProps,
	getValidBroadwayPax,
} from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getTotalGuestCount,
} from 'Utils/bookingUtils';
import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { read } from 'Utils/sessionStoreUtil';
import {
	getBooking,
	getDomainConfig,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { fetchReserveSessionKey } from 'Thunks/reserve';
import {
	setBookingPeople,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import { cancelReservation } from 'Actions/reserve';

import { SELECT_PAGE } from 'Constants/analytics';
import { BROADWAY_SVG_INCLUDED_TGIDS } from 'Constants/broadwayInclusion';
import {
	BOOKING_FLOW_STAGE,
	BROADWAY_SEAT_SELECTION_VISUALIZATION,
	BROADWAY_SECTION_STATES,
	CALENDAR_CONSTS,
	ERROR_MESSAGES,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { DwebLoader } from './components/loaders/dwebLoaders';
import MwebBroadwaySkeleton from './components/loaders/mwebLoader';
import { BroadwayModal } from './components/modal';
import { OldSvg } from './components/oldSvg';
import { SelectionFieldMobile } from './components/sectionFieldMobile';
import { SelectionFieldDesktop } from './components/selectionFieldDesktop';
import { useCalendarState } from './hooks/useCalendarState';
import { useSeatmapData } from './hooks/useSeatmapData';
import {
	delimiterMwebStyles,
	mwebBottombarStyles,
	pageWrapperMwebStyles,
	pageWrapperStyles,
	seatmapSelectionWrapperMwebStyles,
	seatmapSelectionWrapperStyles,
	seatmapWrapper,
	sectionHeadingMwebStyles,
	sectionHeadingStyles,
	selectionFieldsMwebWrapperStyles,
	selectionFieldsWrapperStyles,
	subheadingMwebStyles,
	subheadingStyles,
	tourListStyles,
} from './styles';

type BroadwaySelectScreenProps = {
	isDesktop: boolean;
};

const BroadwaySelectScreen: React.FC<BroadwaySelectScreenProps> = ({
	isDesktop,
}) => {
	const bookingHeaderRef = useRef<HTMLDivElement>(null);
	const reserveAPIfetchController = useRef<AbortController | null>(null);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const showConfirmModalTransition = useRef(false);

	const router = useRouter();
	const { id, lang } = router.query as { id: string; lang: string };
	const dispatch = useDispatch();

	const [hoveredTour, setHoveredTour] = useState<any>(null);
	const [highlightedTourId, setHighlightedTourId] = useState<number>(0);
	const [modalType, setModalType] = useState<string | null>(null);
	const [completeProgressBar, setCompleteProgressBar] = useState(false);

	const booking = useSelector(state => getBooking(state, id));
	const pricing = useSelector(state => getPricing(state, id));
	const product = useSelector(state => getProduct(state, id));
	const domainConfig = useSelector(state => getDomainConfig(state));
	const isPriceFetchInProgress = useSelector(state =>
		getPriceFetchingStatus(state, id),
	);

	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
		selectedVariantId,
	} = booking ?? {};

	const shouldShowMainContent = useMemo(
		() => selectedDate && selectedTime && getTotalGuestCount(booking),
		[selectedDate, selectedTime, booking],
	);

	const sortedSlotsProps = useMemo(
		() =>
			getSortedTourSlotsProps({
				pricing,
				date: selectedDate,
				filteredTime: selectedTime,
				highlightedTourId,
			}),
		[pricing, selectedDate, selectedTime, highlightedTourId],
	);

	const { isCalendarOpen, toggleCalendar, closeCalendar } =
		useCalendarState(booking);

	const { experimentalSeatSvg, isLoading } = useSeatmapData(
		id,
		sortedSlotsProps,
	);

	const mbName = domainConfig.name === 'Headout' ? null : domainConfig.name;

	const [selectionStage, setSelectionStage] = useState<string>(
		selectedDate
			? BROADWAY_SECTION_STATES.DEFAULT
			: BROADWAY_SECTION_STATES.DATE,
	);

	const onTimeOver = () => {
		setModalType(prevModal => {
			prevModal &&
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': prevModal,
				});
			return 'timeout';
		});
	};

	const navigateToCheckout = () => {
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const people = getValidBroadwayPax(
			pricing,
			selectedDate,
			selectedTime,
			selectionMap,
		);

		const flowParams = {
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery(people),
		};
		bookingFlowPush(flowParams);
	};

	const handleTourChange = useCallback(
		({
			id,
			tourId,
			defaultSelection,
		}: {
			id: string;
			tourId: number | null;
			defaultSelection: boolean;
		}) => {
			dispatch(
				setBookingTourId({
					id,
					tourId: tourId ? Number(tourId) : null,
					defaultSelection,
				}),
			);
		},
		[dispatch],
	);

	const handleVariantChange = useCallback(
		({ id, variantId, defaultSelection }: any) => {
			dispatch(
				setBookingVariantId({
					id,
					variantId: variantId ? Number(variantId) : null,
					defaultSelection,
				}),
			);
		},
		[dispatch],
	);

	const handlePeopleChange = useCallback(
		({ id, pricing, people }: any) => {
			dispatch(setBookingPeople({ id, pricing, people }));
		},
		[dispatch],
	);

	const handleSlotClick = useCallback(
		(tour: any) => {
			const { id: tourId, variantId } = tour;
			const { tours, availabilities } = pricing;
			const { groupSize } = booking;

			const inventoriesForDate = filterInventoriesByDate(
				availabilities,
				selectedDate,
			).filter(
				(inventory: any) =>
					inventory.startTime === selectedTime &&
					inventory.tourId === tourId,
			);

			if (tours.length < 1 || inventoriesForDate.length < 1) return;

			setHighlightedTourId(tourId);
			handleTourChange({ id, tourId, defaultSelection: false });
			handleVariantChange({ id, variantId, defaultSelection: false });
			handlePeopleChange({
				id,
				pricing,
				people: { selectionMap, groupSize },
			});
		},
		[
			pricing,
			booking,
			selectedDate,
			selectedTime,
			handleTourChange,
			handleVariantChange,
			handlePeopleChange,
		],
	);

	const isSameBookingDetails = (tourId: any, variantId: any, pax: any) => {
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		if (
			!savedSessions ||
			!savedSessions[tourId] ||
			!savedSessions[tourId][variantId]
		)
			return false;
		const { date, time, paxNumber } = savedSessions[tourId][variantId];
		return (
			selectedDate === date && selectedTime === time && paxNumber === pax
		);
	};

	const isReservationExpired = (tourId: any, variantId: any) => {
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		if (
			!savedSessions ||
			!savedSessions[tourId] ||
			!savedSessions[tourId][variantId]
		)
			return true;
		const expiryTime = new Date(
				savedSessions[tourId][variantId].reserveSessionExpiry,
			),
			currentTime = new Date();
		return currentTime >= expiryTime;
	};

	const ctaClickHandler = () => {
		trackEvent({
			eventName: 'Select Page CTA Clicked',
			Label: 'Get Seats',
		});
		setModalType(prevModal => {
			prevModal &&
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': prevModal,
				});
			return 'loader';
		});
		const pax = getSelectedNumberFromMap(
			getDefaultPaxType(pricing),
			selectionMap,
		);
		if (
			!isSameBookingDetails(id, selectedVariantId, pax) ||
			isReservationExpired(id, selectedVariantId)
		) {
			const controller = new AbortController();
			reserveAPIfetchController.current = controller;
			(
				dispatch(
					fetchReserveSessionKey({
						id,
						selectedDate,
						selectedTime,
						selectedPax: pax,
						selectedVariantId,
						selectedTourId,
						signal: reserveAPIfetchController?.current.signal,
					}),
				) as any
			).then((errStatus: any) => {
				if (errStatus?.message === ERROR_MESSAGES.USER_ABORTED) {
					dispatch(cancelReservation({ id, selectedVariantId }));
				} else {
					setCompleteProgressBar(true);
					timerRef.current = setTimeout(() => {
						timerRef.current = null;
						setCompleteProgressBar(false);
						showConfirmModalTransition.current = true;
						setModalType((prevModal: any) => {
							prevModal &&
								trackEvent({
									eventName: 'Select Page Drawer Closed',
									'Drawer Type': prevModal,
								});
							return errStatus === undefined
								? 'confirmation'
								: 'soldout';
						});
					}, 1100);
				}
				reserveAPIfetchController.current = null;
			});
		} else {
			setModalType((prevModal: any) => {
				prevModal !== false &&
					trackEvent({
						eventName: 'Select Page Drawer Closed',
						'Drawer Type': prevModal,
					});
				return 'confirmation';
			});
		}
	};

	const showNewSeatmap = BROADWAY_SVG_INCLUDED_TGIDS.includes(Number(id));
	const showHifiSeatmap = BROADWAY_SEAT_SELECTION_VISUALIZATION.includes(
		parseInt(id),
	);

	useEffect(() => {
		trackEvent({
			eventName: SELECT_PAGE.PAGE_VIEWED,
		});
	}, []);

	useEffect(() => {
		if (isPriceFetchInProgress) {
			dispatch(
				setBookingPeople({
					id,
					pricing,
					people: { selectionMap: null, groupSize: null },
				}),
			);
		}
	}, [isPriceFetchInProgress]);

	return (
		<>
			<Conditional if={isDesktop}>
				<BookingFlowHeader headerRef={bookingHeaderRef} />
			</Conditional>
			<Conditional if={isCalendarOpen && isDesktop}>
				<Calendar
					id={id}
					onClose={closeCalendar}
					routeToSelectOnCheckAvailability={false}
					animateClosing={false}
					isLtt
					showTimeSlots
					calendarTypeOverride={
						CALENDAR_CONSTS.CAL_TYPES.REGULAR_CALENDAR
					}
					showLoader={!isDesktop}
					isBroadway={true}
					skipTimeSlotAnimation={true}
					afterDateChange={() => {
						dispatch(setBookingTime({ id, time: null }));
						dispatch(
							setBookingPeople({
								id,
								pricing,
								people: {
									selectionMap: null,
									groupSize: null,
								},
							}),
						);
						dispatch(
							setBookingTourId({
								id,
								tourId: null,
								defaultSelection: true,
							}),
						);
						dispatch(
							setBookingVariantId({
								id,
								variantId: null,
								defaultSelection: true,
							}),
						);
					}}
				/>
			</Conditional>
			<Conditional
				if={
					!isDesktop &&
					selectionStage !== BROADWAY_SECTION_STATES.DEFAULT
				}
			>
				<BroadwayDateTimeSelectionDrawer
					id={id}
					isOpen={true}
					autoSelectTimeSlots={false}
					openCalendarFirst={
						selectionStage === BROADWAY_SECTION_STATES.DATE
					}
					isBroadway={true}
					selectionStage={selectionStage}
					setSelectionStage={setSelectionStage}
					handleToggle={() => {
						if (getTotalGuestCount(booking) > 0) {
							if (selectedTime) {
								setSelectionStage(BROADWAY_SECTION_STATES.PAX);
							} else {
								setSelectionStage(
									BROADWAY_SECTION_STATES.DEFAULT,
								);
							}
						}
					}}
				/>
			</Conditional>
			<section
				className={
					isDesktop ? pageWrapperStyles : pageWrapperMwebStyles
				}
			>
				<Conditional if={isDesktop && isLoading}>
					<DwebLoader />
				</Conditional>
				<Conditional if={shouldShowMainContent}>
					<section>
						<Conditional if={isDesktop}>
							<h1
								data-qa-marker='broadway-select-your-preferences-heading'
								className={sectionHeadingStyles}
							>
								{
									strings.BROADWAY_SELECT.HEADERS
										.YOUR_PREFERENCES
								}
							</h1>
						</Conditional>
						<div
							className={
								isDesktop
									? selectionFieldsWrapperStyles
									: selectionFieldsMwebWrapperStyles
							}
						>
							<Conditional if={isDesktop}>
								<SelectionFieldDesktop
									heading={
										strings.BROADWAY_SELECT.HEADERS
											.DATE_TIME_HEADING
									}
									content={[
										getHumanReadableDate(selectedDate),
										getHumanReadableTime(selectedTime),
									]}
									clickHandler={() => {
										toggleCalendar(true);
										trackEvent({
											eventName:
												'Itinerary Card Edit Button Clicked',
											Type: 'Datetime',
										});
									}}
									icon={
										<SmallCalendar data-qa-marker='broadway-select-datetime-icon' />
									}
								/>
								<SelectionFieldDesktop
									heading={
										strings.BROADWAY_SELECT.HEADERS
											.NO_OF_TICKETS_HEADING
									}
									content={[getTotalGuestCount(booking)]}
									clickHandler={() => {
										toggleCalendar(true);
										trackEvent({
											eventName:
												'Itinerary Card Edit Button Clicked',
											Type: 'Pax',
										});
									}}
									icon={
										<FieldCheveron data-qa-marker='broadway-select-pax-icon' />
									}
								/>
							</Conditional>
							<Conditional if={!isDesktop}>
								<SelectionFieldMobile
									heading={
										strings.BROADWAY_SELECT.HEADERS
											.DATE_TIME_HEADING
									}
									content={[
										getHumanReadableDate(selectedDate),
										getHumanReadableTime(selectedTime) ||
											'',
									]}
									isDate={true}
									clickHandler={() => {
										if (isDesktop) {
											toggleCalendar(true);
										} else {
											setSelectionStage(
												BROADWAY_SECTION_STATES.TIME,
											);
										}
										trackEvent({
											eventName:
												'Itinerary Card Edit Button Clicked',
											Type: 'Datetime',
										});
									}}
									icon={
										<SmallCalendarSVG data-qa-marker='broadway-select-datetime-icon' />
									}
								/>
								<Conditional if={!isDesktop}>
									<div className={delimiterMwebStyles} />
								</Conditional>
								<SelectionFieldMobile
									heading={
										strings.BROADWAY_SELECT.HEADERS
											.NO_OF_TICKETS_HEADING
									}
									content={[getTotalGuestCount(booking)]}
									clickHandler={() => {
										if (isDesktop) {
											toggleCalendar(true);
										} else {
											setSelectionStage(
												BROADWAY_SECTION_STATES.PAX,
											);
										}
										trackEvent({
											eventName:
												'Itinerary Card Edit Button Clicked',
											Type: 'Pax',
										});
									}}
									icon={
										<UsersSVG data-qa-marker='broadway-select-pax-icon' />
									}
								/>
							</Conditional>
						</div>
					</section>

					<Conditional
						if={!isDesktop && (isLoading || isPriceFetchInProgress)}
					>
						<MwebBroadwaySkeleton />
					</Conditional>

					<Conditional if={!isLoading && !isPriceFetchInProgress}>
						<section className={tourListStyles}>
							<div
								style={
									selectedTourId && !isDesktop
										? { paddingBottom: '84px' }
										: {}
								}
								className={
									isDesktop
										? seatmapSelectionWrapperStyles
										: seatmapSelectionWrapperMwebStyles
								}
							>
								<h1
									className={
										isDesktop
											? sectionHeadingStyles
											: sectionHeadingMwebStyles
									}
									data-qa-marker='broadway-select-seat-selection-heading'
								>
									{
										strings.BROADWAY_SELECT.HEADERS
											.SEAT_SELECTION_HEADER
									}
								</h1>
								<div
									className={
										isDesktop
											? subheadingStyles
											: subheadingMwebStyles
									}
									data-qa-marker='broadway-additional-fees-subheading'
								>
									<ServiceFeesSubtext
										pricing={pricing}
										booking={booking}
										id={id}
										isNewBroadwayScreen
									/>
								</div>
								<div
									className={
										!showNewSeatmap && !isDesktop
											? seatmapWrapper
											: ''
									}
								>
									<BroadwaySeatmapSelector
										id={id}
										isDesktop={isDesktop}
										variantSelected={() => {}}
										isExperiment={showNewSeatmap}
										highlightedTourId={highlightedTourId}
										setHighlightedTourId={
											setHighlightedTourId
										}
										hoveredTour={hoveredTour}
										setHoveredTour={setHoveredTour}
										svgData={experimentalSeatSvg}
										hideSeatmap={isDesktop}
									/>
								</div>
							</div>

							<Conditional if={isDesktop}>
								{showNewSeatmap ? (
									<BroadwaySvg
										selectedTourId={selectedTourId}
										selectedTourDate={selectedDate}
										pricing={pricing}
										slotClickHandler={handleSlotClick}
										hoveredTour={hoveredTour}
										setHoveredTour={setHoveredTour}
										allTours={sortedSlotsProps}
										tgid={id}
										svgData={experimentalSeatSvg as string}
									/>
								) : (
									<OldSvg id={id} />
								)}
							</Conditional>
						</section>
					</Conditional>
				</Conditional>
				<Conditional if={selectedTourId && isDesktop}>
					<BroadwayBottombar
						booking={booking}
						pricing={pricing}
						lang={lang}
						ctaClickHandler={ctaClickHandler}
					/>
				</Conditional>
				<Conditional if={selectedTourId && !isDesktop}>
					<div className={mwebBottombarStyles}>
						<Button
							as='button'
							onClick={ctaClickHandler}
							primaryText={
								strings.BROADWAY_SELECT.BUTTON_GET_SEATS
							}
							size='medium'
							state='default'
							btnType='primary'
							variant='primary'
							data-qa-marker='broadway-get-seats-button'
							data-qa-id='broadway-get-seats-button'
						/>
					</div>
				</Conditional>

				<Conditional if={modalType}>
					<BroadwayModal
						booking={booking}
						pricing={pricing}
						id={id}
						isDesktop={isDesktop}
						onTimeOver={onTimeOver}
						navigateToCheckout={navigateToCheckout}
						modalType={modalType}
						setModalType={setModalType}
						showSeatmap={showHifiSeatmap}
						lang={lang}
						product={product}
						mbName={mbName}
						completeProgressBar={completeProgressBar}
						setCompleteProgressBar={setCompleteProgressBar}
						reserveAPIfetchController={reserveAPIfetchController}
						timerRef={timerRef}
						showConfirmModalTransition={showConfirmModalTransition}
					/>
				</Conditional>
			</section>
		</>
	);
};

export default memo(BroadwaySelectScreen);
