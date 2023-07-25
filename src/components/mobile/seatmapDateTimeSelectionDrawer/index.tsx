import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Calendar from 'Containers/common/calendar';
import HorizontalDateList from 'Containers/common/horizontalDateList';

import Conditional from 'Components/common/conditional';
import { InlineLoader } from 'Components/common/pageLoader';
import FilterTime from 'Components/common/seatmapSelectPage/timeSelection';
import { SeatmapDateTimeSelectionDrawerProps } from 'Components/mobile/seatmapDateTimeSelectionDrawer/interface';
import {
	DatesContainer,
	LoaderContainer,
	SeatmapDateTimeSelectionWrapper,
	SeatsSelectionOverlayWrapper,
	TimeContainer,
} from 'Components/mobile/seatmapDateTimeSelectionDrawer/styles';

import { isLttShow } from 'Utils/bookingUtils';
import { getDateWeekRange, getDistinctTimes } from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getHost,
	getPricing,
} from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import { setBookingDate } from 'Actions/booking';

import {
	HARRY_POTTER_CURSED_CHILD_TGID,
	SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const SeatmapDateTimeSelectionDrawer = ({
	id,
	isOpen = false,
	handleToggle = () => {},
	routeToBookingFlow,
	openCalendarFirst = false,
	highlightSelectedTimeSlot = true,
	autoSelectTimeSlots = true,
}: SeatmapDateTimeSelectionDrawerProps) => {
	const drawerRef = useRef<HTMLDivElement>(null);

	const dispatch = useDispatch();

	const pricing = useSelector(state => getPricing(state, id));
	const booking = useSelector(state => getBooking(state, id));
	const host = useSelector(state => getHost(state));
	const inventoryData = useSelector(state =>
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
	};

	const getTimeSlotHeading = () => {
		if (isHarryPotterTgid) return strings.LTT.TWO_PART_SHOW;
		return showTimeHeading
			? strings.LTT.SELECT_TIME
			: strings.LTT.AVAILABLE_TIME;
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
				useSeatmapPrices: true,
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
		const body = document.querySelector('body');
		if (body && (isOpen || isCalendarOpen)) body.style.overflow = 'hidden';
		if (body && !(isOpen || isCalendarOpen)) body.style.overflow = 'auto';
		return () => {
			if (body) body.style.overflow = 'auto';
		};
	}, [isOpen, isCalendarOpen]);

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

	return (
		<>
			<SeatsSelectionOverlayWrapper
				isOpen={(isDrawerOpen || isCalendarOpen) && isOpen}
				onClick={() => {
					if (!inventoryData && !transitionType) return;
					setDrawerOpen(false);
					setTransitionType('toZero');
					setTimeout(() => {
						handleToggle();
					}, SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME);
				}}
			/>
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
								// @ts-expect-error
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
								pricing={pricing}
								date={tempSelectedDate}
								onConfirm={onConfirm}
								filteredTime={selectedTime}
								autoSelect={
									!selectedTime || autoSelectTimeSlots
								}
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
					afterDelayOnOverlayClick={() => {
						handleToggle();
						if (drawerRef && drawerRef.current)
							drawerRef.current.style.visibility = 'visible';
					}}
					onOverlayClick={() => {
						if (drawerRef && drawerRef.current) {
							drawerRef.current.style.visibility = 'hidden';
						}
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
