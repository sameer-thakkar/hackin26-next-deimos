import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';

import { BrandLoader } from 'Components/common/brandLoader';
import TimeListItem from 'Components/common/timeListItem';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getPriceTag, getStructuredTimeList } from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingSlot, setBookingTime } from 'Actions/booking';

import {
	BOOKING_FLOW_TYPE,
	BOOKING_STAGES,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';

const PAGINATE_TIME_SLOTS_LIMIT = 6;

const TimeListWrapper = styled.div`
	display: grid;
	grid-row-gap: 0.75rem;
	width: 100%;
`;

const TimeListContainer = styled.div<{
	$showTimeSwipesheetLevelBooster?: boolean;
	$preventPaddingBottom?: boolean;
}>`
	padding-bottom: ${({ $preventPaddingBottom = false }) =>
		$preventPaddingBottom ? '0' : '3.875rem'};

	${({ $showTimeSwipesheetLevelBooster }) =>
		$showTimeSwipesheetLevelBooster &&
		`
	padding-top: 3.375rem;`}
`;

export interface TrackTimeChangeFuncProps {
	time?: string;
	price?: string;
	currency?: string;
	triggeredBy?: string;
	tourId?: string;
}

type VerticalTimeListProps = {
	id: any;
	showFrom?: any;
	changeBookingStage?: any;
	isSeatmapFlow?: boolean;
	scrollIntoView?: boolean;
	showTimeSwipesheetLevelBooster?: boolean;
	shouldAutoScroll?: boolean;
	tourId?: any;
	showNewTimeSlot?: boolean;
	hidePageLoader?: boolean;
	preventMarginTop?: boolean;
	preventPaddingBottom?: boolean;
	paginateTimeSlots?: boolean;
	disableDefaultSelection?: boolean;
	trackTimeChangeFunc?: (args: TrackTimeChangeFuncProps) => void;
};

const TimeList: React.FC<VerticalTimeListProps> = ({
	id,
	shouldAutoScroll,
	scrollIntoView,
	changeBookingStage,
	isSeatmapFlow,
	showTimeSwipesheetLevelBooster,
	showNewTimeSlot,
	hidePageLoader,
	preventMarginTop,
	preventPaddingBottom,
	paginateTimeSlots = false,
	trackTimeChangeFunc,
}) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const timeoutRef = useRef<NodeJS.Timeout | null>(null);
	const containerRef = useRef<HTMLDivElement | null>(null);

	const {
		booking: {
			selectedDate,
			selectedTourId,
			selectedTime,
			isExperimentalFlow,
			isDefaultTime,
		},
		pricing,
		product,
		booking,
	} = useAppSelector(state => {
		return {
			booking: getBooking(state, id),
			pricing: getPricing(state, id),
			product: getProduct(state, id),
		};
	});
	const [showMoreTimeSlotsClicked, setShowMoreTimeSlotsClicked] = useState(
		Boolean(selectedTime),
	);

	const tour = useMemo(
		() => pricing?.tourMap?.[`${selectedTourId}`]?.[0],
		[pricing, selectedTourId],
	);

	const getTimeSlots = useCallback(() => {
		if (
			selectedTourId &&
			pricing?.inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]
		) {
			return pricing?.inventoryMapByTourDate?.[selectedTourId]?.[
				selectedDate
			];
		}
		return [];
	}, [selectedTourId, pricing, selectedDate]);

	const scrollToCenter = useCallback(() => {
		const containerEl = containerRef.current;
		if (!containerEl || !shouldAutoScroll) return;
		const containerRect = containerEl.getBoundingClientRect();
		const offset = 0;
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const screenCenterDistance = window?.innerHeight / 2;
		const elementHeight = containerRect.height + offset;
		const scrollPosition =
			scrollTopDistance - screenCenterDistance + elementHeight;

		if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
	}, [shouldAutoScroll]);

	const onTimeChange = ({
		id,
		time,
		pricing,
		tourId,
		defaultSelection,
	}: any) => {
		dispatch(setBookingTime({ id, time, defaultSelection }));
		dispatch(setBookingSlot({ id, time, pricing, tourId }));
	};

	useEffect(() => {
		sendAnalyticsEvent();

		// Always select the first available timeslot by default
		selectFirstAvailableTimeSlot(selectedTime);
		if (scrollIntoView) {
			containerRef.current?.scrollIntoView();
		}

		if (shouldAutoScroll) {
			if (!showNewTimeSlot) {
				scrollToCenter();
			} else if (containerRef.current) {
				const containerRect =
					containerRef.current.getBoundingClientRect();
				const scrollPosition =
					window.pageYOffset +
					containerRect.top -
					(window.innerHeight - containerRect.height - 100);

				window.scrollTo({
					top: scrollPosition,
					behavior: 'smooth',
				});
			}
		}

		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, [selectedTourId]);

	useEffect(() => {
		const timeSlots = getTimeSlots();
		const shouldAutoSelectAgain = timeSlots.length === 1;
		if (shouldAutoSelectAgain && selectedTourId && selectedDate) {
			selectFirstAvailableTimeSlot(selectedTime);
		}
		if (selectedDate) sendAnalyticsEvent();
		if (
			selectedTime &&
			!timeSlots?.some(
				(slot: any) =>
					slot.startTime === selectedTime &&
					slot.startDate === selectedDate,
			)
		) {
			onTimeChange({
				id,
				time: null,
				tourId: selectedTourId,
				pricing,
				defaultSelection: true,
			});
		}
	}, [getTimeSlots, selectedDate, selectedTourId, selectedTime]);

	useEffect(() => {
		if (!selectedTime && showMoreTimeSlotsClicked) {
			setShowMoreTimeSlotsClicked(false);
		}
	}, [selectedDate]);

	const selectFirstAvailableTimeSlot = useCallback(
		(selectedTime: any) => {
			const selectedTimeSlot = getTimeSlots().find(
				(inv: any) =>
					inv?.availability !== 'CLOSED' &&
					inv?.startTime === selectedTime,
			);

			// Always select the first available timeslot by default
			const timeSlot = getTimeSlots().find(
				(inv: any) => inv?.availability !== 'CLOSED',
			);

			if (timeSlot) {
				// If no time is selected or the selected time is not valid, select the first available
				if (!selectedTimeSlot) {
					onTimeSlotClick({
						selectedTimeKey: timeSlot?.startTime,
						defaultSelection: true,
					});
				}
			}
		},
		[pricing, id, getTimeSlots],
	);

	const sendAnalyticsEvent = useCallback(() => {
		const isMultiVariant = hasMultipleAvailableVariants(product);
		if (selectedDate) {
			const structuredTimeList = getStructuredTimeList(
				getTimeSlots(),
				pricing,
				isSeatmapFlow,
				intl,
			);
			const tourFlowType = isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;
			const flowType = isSeatmapFlow
				? BOOKING_FLOW_TYPE.SEATMAP
				: tourFlowType;
			trackEvent({
				eventName: 'TimeSlots Viewed',
				tourGroupId: id,
				date: selectedDate,
				tourId: selectedTourId,
				timeSlots: structuredTimeList,
				flowType,
			});
		}
	}, [
		product,
		selectedDate,
		getTimeSlots,
		pricing,
		isSeatmapFlow,
		id,
		selectedTourId,
	]);

	useEffect(() => {
		try {
			if (selectedTime && trackTimeChangeFunc) {
				const selectedTimeSlot = getPriceTag(
					getTimeSlots()?.find(
						(inv: { startTime: string }) =>
							inv?.startTime === selectedTime,
					),
					pricing?.currency,
				);
				if (selectedTimeSlot) {
					trackTimeChangeFunc?.({
						time: selectedTime,
						price: selectedTimeSlot?.price,
						currency: selectedTimeSlot?.currency?.code,
						tourId: selectedTourId,
						triggeredBy: isDefaultTime ? 'Automatic' : 'User',
					});
				}
			}
		} catch (error) {
			// do nothing
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedTime, selectedDate, isDefaultTime]);

	const onTimeSlotClick = ({
		selectedTimeKey,
		defaultSelection,
	}: {
		selectedTimeKey: string;
		defaultSelection?: boolean;
	}) => {
		onTimeChange({
			id,
			time: selectedTimeKey,
			tourId: selectedTourId,
			pricing,
			defaultSelection,
		});

		changeBookingStage?.(BOOKING_STAGES.PAX_SELECTION);
	};

	const getTimeSlotHTML = () => {
		const { currency } = pricing;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);
		const timeSlots = getTimeSlots();

		const displayedTimeSlots =
			paginateTimeSlots &&
			timeSlots.length > PAGINATE_TIME_SLOTS_LIMIT &&
			!showMoreTimeSlotsClicked
				? timeSlots.slice(0, PAGINATE_TIME_SLOTS_LIMIT)
				: timeSlots;

		const timeSlotHTML = displayedTimeSlots.map((slot: any, index: any) => {
			const { startTime: slotTimeKey } = slot;
			const { endTime, duration } = getSchedule(tour, slot, intl);
			const isActive = slotTimeKey === selectedTime;
			const priceTag = getPriceTag(slot, currency);
			const inventoryType = getInventoryType(tour);
			const openCloseTime = getOpenCloseTime(
				slotTimeKey,
				endTime,
				inventoryType,
				intl,
			);

			return (
				<TimeListItem
					tgid={id}
					key={index}
					timeSlot={slotTimeKey}
					isActive={isActive}
					priceTag={priceTag}
					singleTimeSlotMode={timeSlots?.length === 1}
					hasSingleVariant={hasSingleVariant}
					// @ts-expect-error TS(2322): Type '((selectedTimeKey: any) => void) | null' is ... Remove this comment to see the full error message
					onDropDownItemSelect={
						isActive
							? isExperimentalFlow
								? selectedTimeKey =>
										onTimeSlotClick({
											selectedTimeKey,
										})
								: null
							: selectedTimeKey =>
									onTimeSlotClick({
										selectedTimeKey,
									})
					}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={slot}
					tour={tour}
					showNewTimeSlot={showNewTimeSlot}
					isExperimentalCard={isExperimentalFlow}
					preventMarginTop={preventMarginTop}
				/>
			);
		});

		if (
			paginateTimeSlots &&
			timeSlots.length > PAGINATE_TIME_SLOTS_LIMIT &&
			!showMoreTimeSlotsClicked
		) {
			return (
				<>
					{timeSlotHTML}
					<Button
						as='button'
						size='medium'
						variant='tertiary'
						btnType='black'
						width='100%'
						primaryText={intl.t('MWEB_CHECKOUT_PAGE.VIEW_MORE')}
						onClick={() => setShowMoreTimeSlotsClicked(true)}
					/>
				</>
			);
		}

		return timeSlotHTML;
	};

	if (!selectedTourId && !hidePageLoader) {
		return <BrandLoader isLoading />;
	}

	return (
		<TimeListContainer
			ref={containerRef}
			className='time-list'
			$showTimeSwipesheetLevelBooster={showTimeSwipesheetLevelBooster}
			$preventPaddingBottom={preventPaddingBottom}
		>
			<TimeListWrapper>{getTimeSlotHTML()}</TimeListWrapper>
		</TimeListContainer>
	);
};

export default TimeList;
