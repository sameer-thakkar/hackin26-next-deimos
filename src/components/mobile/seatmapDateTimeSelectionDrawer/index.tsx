import { useEffect, useRef, useState } from 'react';

import Calendar from 'Containers/common/calendar';
import HorizontalDateList from 'Containers/common/horizontalDateList';

import Conditional from 'Components/common/conditional';
import { InlineLoader } from 'Components/common/inlineLoader';
import FilterTime from 'Components/common/seatmapSelectPage/timeSelection';
import type { SeatmapDateTimeSelectionDrawerProps } from 'Components/mobile/seatmapDateTimeSelectionDrawer/interface';
import {
	DatesContainer,
	LoaderContainer,
	SeatmapDateTimeSelectionWrapper,
	SeatsSelectionOverlayWrapper,
	TimeContainer,
} from 'Components/mobile/seatmapDateTimeSelectionDrawer/styles';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { isLttShow } from 'Utils/bookingUtils';
import { getDateWeekRange, getDistinctTimes } from 'Utils/pricingUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';
import {
	getBooking,
	getCalendarInventories,
	getHost,
	getPricing,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchPricingForRange } from 'Thunks/pricing';
import { setBookingDate, setBookingTime } from 'Actions/booking';

import {
	BROADWAY_SECTION_STATES,
	HARRY_POTTER_CURSED_CHILD_TGID,
	SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME,
} from 'Constants/constants';

import { BroadwayPaxSelection } from './broadway/broadwayPaxSelection';

const SeatmapDateTimeSelectionDrawer = ({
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
}: SeatmapDateTimeSelectionDrawerProps) => {
	const intl = useIntlAdapter();
	const drawerRef = useRef<HTMLDivElement>(null);

	const dispatch = useAppDispatch();

	const pricing = useAppSelector(state => getPricing(state, id));
	const booking = useAppSelector(state => getBooking(state, id));
	const host = useAppSelector(state => getHost(state));
	const inventoryData = useAppSelector(state =>
		getCalendarInventories(state, id),
	);

	const [isCalendarOpen, setCalendarOpen] = useState(openCalendarFirst);
	const [isInlineCalendarOpen, setInlineCalendarOpen] = useState(false);

	const [isDrawerOpen, setDrawerOpen] = useState(!openCalendarFirst);
	const [transitionType, setTransitionType] = useState('');
	const [isTransitioning, setTransitioning] = useState(false);

	const isLtt = isLttShow(host);
	const { selectedDate, selectedTime } = booking;
	const [tempSelectedDate, setTempSelectedDate] = useState(selectedDate);
	const { availabilities } = pricing ?? {};
	const showTimeHeading = pricing
		? getDistinctTimes(availabilities, { date: tempSelectedDate }, true)
				?.length > 1
		: undefined;
	const isHarryPotterTgid = String(id) === HARRY_POTTER_CURSED_CHILD_TGID;

	const swallowClick = (e: any) => {
		e.stopPropagation();
	};

	const onDateChange = () => {
		if (openCalendarFirst) {
			setDrawerOpen(true);
			setTransitionType('fromCalendar');
		}
	};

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

	const getTimeSlotHeading = () => {
		if (isHarryPotterTgid) return intl.t('LTT.TWO_PART_SHOW');
		return showTimeHeading
			? intl.t('LTT.SELECT_TIME')
			: intl.t('LTT.AVAILABLE_TIME');
	};

	const handleCalendarClose = () => {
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

	const handleTransitionToDateTimeDrawer = ({ isOverlayClicked = false }) => {
		if (!isOverlayClicked) setTransitionType('fromCalendar');
		setInlineCalendarOpen(false);
	};

	useEffect(() => {
		if (!isOpen) {
			setTransitionType('');
			return;
		}
		if (openCalendarFirst) {
			setCalendarOpen(true);
			return;
		}
		setDrawerOpen(true);
		setTransitionType('fromZero');
		setTempSelectedDate(selectedDate);
	}, [isOpen]);

	useEffect(() => {
		if (typeof window === 'undefined') return;
		if (isOpen) removeBodyScroll(true);
		if (!isOpen) removeBodyScroll(false);
		return () => {
			removeBodyScroll(false);
		};
	}, [isOpen]);

	useEffect(() => {
		if (
			!transitionType ||
			transitionType === 'fromZero' ||
			transitionType === 'toZero'
		)
			return;
		setTransitioning(true);
		setTimeout(() => {
			setTransitioning(false);
		}, SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME);
	}, [transitionType]);

	useEffect(() => {
		setTempSelectedDate(selectedDate);
	}, [selectedDate]);

	useEffect(() => {
		if (selectedTime) {
			setSelectionStage?.(BROADWAY_SECTION_STATES.PAX);
		}
	}, [selectedTime]);

	useEffect(() => {
		if (tempSelectedDate && isBroadway)
			dispatch(
				setBookingTime({ id, time: null, defaultSelection: true }),
			);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tempSelectedDate]);

	return (
		<>
			<SeatsSelectionOverlayWrapper
				id='seats-selection-drawer-overlay'
				isOpen={(isDrawerOpen || isCalendarOpen) && isOpen}
				onClick={() => {
					if ((!inventoryData && !transitionType) || isBroadway)
						return;
					setDrawerOpen(false);
					setTransitionType('toZero');
					setTimeout(() => {
						handleToggle();
					}, SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME);
				}}
			/>

			<Conditional if={selectionStage === BROADWAY_SECTION_STATES.PAX}>
				<BroadwayPaxSelection
					id={id as any}
					pricing={pricing}
					booking={booking}
					setSelectionStage={setSelectionStage as any}
					handleClosePopup={() => {
						setSelectionStage?.(BROADWAY_SECTION_STATES.DEFAULT);
					}}
				/>
			</Conditional>
			<Conditional
				if={
					!isBroadway ||
					selectionStage !== BROADWAY_SECTION_STATES.PAX
				}
			>
				<SeatmapDateTimeSelectionWrapper
					ref={drawerRef}
					transitionType={transitionType}
					onClick={swallowClick}
				>
					{isTransitioning ? (
						<LoaderContainer>
							<InlineLoader />
						</LoaderContainer>
					) : (
						<>
							<DatesContainer>
								<HorizontalDateList
									id={id}
									selectedDate={tempSelectedDate ?? null}
									pricing={pricing}
									afterDateChange={onDateChange}
									isLtt={isLtt}
									isNarrow
									onSeatMapDateChange={onTempDateChange}
									onClickMoreDates={() => {
										setTransitionType('toCalendar');
										setTimeout(() => {
											setInlineCalendarOpen(true);
										}, SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME);
									}}
								/>
							</DatesContainer>
							<TimeContainer>
								<div className='heading'>
									{getTimeSlotHeading()}
								</div>
								<FilterTime
									id={id}
									pricing={pricing}
									date={tempSelectedDate}
									onConfirm={onConfirm}
									filteredTime={selectedTime}
									autoSelect={
										isBroadway
											? false
											: !selectedTime ||
											  autoSelectTimeSlots
									}
									isBroadwayTimeSlot={isBroadway}
									showContinueButton
									isInDateTimeDrawer
									routeToBookingFlow={routeToBookingFlow}
									highlightSelectedTimeSlot={
										highlightSelectedTimeSlot
									}
									fetchPricing={onFetchPricing}
								/>
							</TimeContainer>
						</>
					)}
				</SeatmapDateTimeSelectionWrapper>
			</Conditional>
			<Conditional
				if={(isCalendarOpen || isInlineCalendarOpen) && isOpen}
			>
				<Calendar
					id={id}
					isSeatmap
					isLtt={isLtt}
					afterDateChange={onDateChange}
					showOverlay={false}
					trackCalendarDateSelected={false}
					animateOpening={isCalendarOpen}
					animateClosing
					highlightSelectedDate={!isCalendarOpen}
					selectedDate={tempSelectedDate}
					onTempDateChange={onTempDateChange}
					isBroadway={isBroadway}
					onOverlayClick={() => {
						if (isBroadway) return;
						setTimeout(() => {
							handleToggle();
						}, SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME);
					}}
					onClose={
						isCalendarOpen
							? handleCalendarClose
							: handleTransitionToDateTimeDrawer
					}
				/>
			</Conditional>
		</>
	);
};

export default SeatmapDateTimeSelectionDrawer;
