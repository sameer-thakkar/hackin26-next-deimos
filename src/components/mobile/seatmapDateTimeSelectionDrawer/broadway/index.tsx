import { useEffect, useRef, useState } from 'react';

import Calendar from 'Containers/common/calendar';
import HorizontalDateList from 'Containers/common/horizontalDateList';

import Conditional from 'Components/common/conditional';
import { InlineLoader } from 'Components/common/inlineLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import FilterTime from 'Components/common/seatmapSelectPage/timeSelection';
import {
	BroadwaySelectionContainer,
	BroadwaySelectionLoaderContainer,
	CalendarWrapper,
	DatesContainer,
	SeatsSelectionOverlayWrapper,
	TimeContainer,
} from 'Components/mobile/seatmapDateTimeSelectionDrawer/styles';
import type { ISlideUpPopupRef } from 'Components/mobile/slideUpPopup';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getTotalGuestCount } from 'Utils/bookingUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import { setBookingDate, setBookingPeople } from 'Actions/booking';

import {
	BROADWAY_SECTION_STATES,
	SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME,
} from 'Constants/constants';

import { BroadwayPaxSelection } from './broadwayPaxSelection';

type IBroadwayDateTimeSelectionDrawerProps = {
	id: string;
	isOpen?: boolean;
	handleToggle?: () => void;
	routeToBookingFlow?: boolean;
	openCalendarFirst?: boolean;
	highlightSelectedTimeSlot?: boolean;
	autoSelectTimeSlots?: boolean;
	isBroadway?: boolean;
	selectionStage: string;
	setSelectionStage: (stage: string) => void;
	routeToSelectScreen?: boolean;
	isInExpPage?: boolean;
};

const BroadwayDateTimeSelectionDrawer = ({
	id,
	isOpen = false,
	handleToggle = () => {},
	routeToBookingFlow,
	openCalendarFirst = false,
	highlightSelectedTimeSlot = true,
	autoSelectTimeSlots = true,
	isBroadway = false,
	selectionStage,
	setSelectionStage,
	routeToSelectScreen,
}: IBroadwayDateTimeSelectionDrawerProps) => {
	const drawerRef = useRef<HTMLDivElement>(null);
	const popupRef = useRef<ISlideUpPopupRef>(null);

	const pricing = useAppSelector(state => getPricing(state, id));
	const booking = useAppSelector(state => getBooking(state, id));

	const dispatch = useAppDispatch();
	const { selectedDate, selectedTime } = booking;

	const [contentLoading, setContentLoading] = useState(false);
	const [isCalendarOpen, setCalendarOpen] = useState(openCalendarFirst);
	const [isInlineCalendarOpen, setInlineCalendarOpen] = useState(false);
	const [showSelections, setShowSelections] = useState(false);
	const [tempSelectedDate, setTempSelectedDate] = useState(selectedDate);

	const onConfirm = () => {
		dispatch(setBookingDate({ id, date: tempSelectedDate }));
		handleToggle();
	};

	const onTempDateChange = (date: any) => {
		setTempSelectedDate(date);
		if (typeof window !== 'undefined' && date) {
			dispatch(
				setBookingDate({ id, date, defaultSelection: true }, true),
			);
		}
	};

	const handleCalendarClose = () => {
		setSelectionStage?.(BROADWAY_SECTION_STATES.TIME);
		setCalendarOpen(false);
		setInlineCalendarOpen(false);
	};

	const onFetchPricing = ({
		id,
		lang,
		selectedDate,
	}: {
		id: string | number;
		lang: string;
		selectedDate: string;
	}) => {
		const dateRange = getDateWeekRange({ selectedDate }) ?? {};
		return dispatch(
			fetchPricingForRange({
				productId: id,
				lang: lang,
				selectedDate,
				flushExistingInventories: true,
				...dateRange,
			}),
		);
	};

	const handleTransitionToDateTimeDrawer = () => {
		setSelectionStage?.(BROADWAY_SECTION_STATES.TIME);
		setInlineCalendarOpen(false);
	};

	useEffect(() => {
		if (!isOpen) {
			setSelectionStage?.(BROADWAY_SECTION_STATES.TIME);
			return;
		}

		if (openCalendarFirst) {
			setCalendarOpen(true);
			return;
		}

		setTempSelectedDate(selectedDate);
	}, [isOpen]);

	useEffect(() => {
		setTempSelectedDate(selectedDate);
	}, [selectedDate]);

	useEffect(() => {
		if (isCalendarOpen && selectionStage === BROADWAY_SECTION_STATES.DATE) {
			setTimeout(() => {
				setShowSelections(true);
			}, 500);
		} else {
			setShowSelections(true);
		}
	}, [isCalendarOpen, selectionStage]);

	useEffect(() => {
		if (selectionStage === BROADWAY_SECTION_STATES.DATE) return;
		setContentLoading(true);
		setTimeout(() => {
			setContentLoading(false);
		}, 300);
	}, [selectionStage]);

	const handleClosePopup = () => {
		popupRef.current?.closePopup();
	};

	useEffect(() => {
		if (selectionStage === BROADWAY_SECTION_STATES.PAX) return;
		// dispatch(
		// 	setBookingPeople({
		// 		id,
		// 		pricing,
		// 		people: { selectionMap: null, groupSize: null },
		// 	}),
		// );
	}, [selectedTime, selectedDate, pricing, id, selectionStage]);

	return (
		<>
			<SeatsSelectionOverlayWrapper isOpen={true} />
			<Conditional if={showSelections}>
				<SlideUpPopup
					bodyStyles={{ padding: '0', overflow: 'hidden' }}
					takeContentHeight
					showHeading={false}
					withoutBackground
					onBackgroundClick={(e: any) => {
						if (e.target.classList.contains('drawer-container')) {
							if (
								selectedDate &&
								selectedTime &&
								getTotalGuestCount(booking)
							) {
								handleClosePopup();
							} else {
								trackEvent({
									eventName: 'Dead Click Captured',
									'Field Name': 'Calendar',
								});
							}
						}
					}}
					ref={popupRef}
					onClose={() => {
						setTimeout(() => {
							setSelectionStage?.(
								BROADWAY_SECTION_STATES.DEFAULT,
							);
						}, 300);
					}}
					disableContentScroll
				>
					<Conditional if={contentLoading}>
						<BroadwaySelectionLoaderContainer>
							<InlineLoader />
						</BroadwaySelectionLoaderContainer>
					</Conditional>

					<RenderOneOf
						positionalConditions={[
							selectionStage === BROADWAY_SECTION_STATES.DATE,
							selectionStage === BROADWAY_SECTION_STATES.TIME,
							selectionStage === BROADWAY_SECTION_STATES.PAX,
						]}
					>
						<CalendarWrapper>
							<Calendar
								id={id}
								isSeatmap
								showOverlay={false}
								trackCalendarDateSelected={false}
								animateOpening={false}
								highlightSelectedDate={!isCalendarOpen}
								selectedDate={tempSelectedDate}
								onTempDateChange={onTempDateChange}
								isBroadway={isBroadway}
								closeOnOverlayClicked={false}
								showRawCalendar={true}
								showLoader={true}
								onClose={
									isCalendarOpen
										? handleCalendarClose
										: handleTransitionToDateTimeDrawer
								}
							/>
						</CalendarWrapper>
						<BroadwaySelectionContainer
							ref={drawerRef}
							isOpen={
								(isCalendarOpen || isInlineCalendarOpen) &&
								isOpen
							}
						>
							<div>
								<DatesContainer>
									<HorizontalDateList
										id={id}
										selectedDate={tempSelectedDate ?? null}
										pricing={pricing}
										isNarrow
										onSeatMapDateChange={onTempDateChange}
										onClickMoreDates={() => {
											setSelectionStage?.(
												BROADWAY_SECTION_STATES.DATE,
											);
											setTimeout(() => {
												setInlineCalendarOpen(true);
											}, SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME);
										}}
									/>
								</DatesContainer>
								<TimeContainer>
									<FilterTime
										id={id}
										isExperimantalTimeSlot={true}
										pricing={pricing}
										date={tempSelectedDate}
										onConfirm={onConfirm}
										filteredTime={selectedTime}
										handleTimeChange={() => {
											setContentLoading(true);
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
											setSelectionStage?.(
												BROADWAY_SECTION_STATES.PAX,
											);
										}}
										autoSelect={
											isBroadway
												? false
												: !selectedTime ||
												  autoSelectTimeSlots
										}
										isBroadwayTimeSlot={true}
										showContinueButton
										isInDateTimeDrawer
										routeToBookingFlow={routeToBookingFlow}
										highlightSelectedTimeSlot={
											highlightSelectedTimeSlot
										}
										fetchPricing={onFetchPricing}
									/>
								</TimeContainer>
							</div>
						</BroadwaySelectionContainer>
						<BroadwayPaxSelection
							id={id}
							pricing={pricing}
							booking={booking}
							handleClosePopup={handleClosePopup}
							setSelectionStage={setSelectionStage}
							routeToSelectScreen={routeToSelectScreen}
						/>
					</RenderOneOf>
				</SlideUpPopup>
			</Conditional>
		</>
	);
};

export default BroadwayDateTimeSelectionDrawer;
