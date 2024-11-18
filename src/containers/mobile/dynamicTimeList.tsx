import React, { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { InlineLoader } from 'Components/common/pageLoader/styles';
import TimeListItem from 'Components/common/timeListItem';

import { trackEvent } from 'Utils/analytics';
import {
	getInventoryType,
	getSchedule,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
	getStructuredTimeList,
} from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { setBookingSlot, setBookingTime } from 'Actions/booking';

import { BOOKING_FLOW_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';

const TimeListWrapper = styled.div`
	display: grid;
	grid-row-gap: 0.75rem;
	width: 100%;
`;

const TimeListContainer = styled.div`
	padding-bottom: 3.875rem;
`;

const LoaderContainer = styled.div`
	display: grid;
	justify-content: center;
	align-items: center;
	min-height: 12.5rem;
`;

const DynamicTimeList = ({ id, isSeatmapFlow }: any) => {
	const dispatch = useDispatch();
	const { booking, pricing, product, isPriceFetchInProgress } = useSelector(
		state => {
			return {
				booking: getBooking(state, id),
				pricing: getPricing(state, id),
				product: getProduct(state, id),
				isPriceFetchInProgress: getPriceFetchingStatus(state, id),
			};
		},
	);

	const { tours, inventoryMapByDate } = pricing;
	const { selectedDate, selectedTourId } = booking;

	const tour = useMemo(() => {
		let selectedTour = tours?.[0] ?? {};
		if (selectedDate && !selectedTourId) {
			const selectedDateTour = inventoryMapByDate[selectedDate]?.[0];
			selectedTour = tours.find(
				(tour: any) => Number(selectedDateTour?.tourId) === tour.id,
			);
		}
		if (selectedTourId) {
			selectedTour = tours.find(
				(tour: any) => Number(selectedTourId) === tour.id,
			);
		}
		return selectedTour;
	}, [selectedDate, selectedTourId, tours, inventoryMapByDate]);

	const onSelectTimeSlot = useCallback(
		({ id, time, pricing, tourId, defaultSelection }: any) => {
			dispatch(setBookingTime({ id, time, defaultSelection }));
			dispatch(setBookingSlot({ id, time, pricing, tourId }));
		},
		[],
	);

	const onTimeSlotClick = useCallback(
		({ selectedTimeKey, defaultSelection }: any) => {
			onSelectTimeSlot({
				id,
				time: selectedTimeKey,
				tourId: selectedTourId,
				pricing,
				defaultSelection,
			});
		},
		[id, selectedTourId, pricing, onSelectTimeSlot],
	);

	const availableTimeSlots = useMemo(() => {
		const { availabilities }: { availabilities: AvailabilityType[] } =
			pricing;
		let slots = availabilities.slice();
		slots.sort(
			(a, b) =>
				getListingPriceFromPriceProfile(a.priceProfile) -
				getListingPriceFromPriceProfile(b.priceProfile),
		);

		if (selectedDate)
			slots = slots.filter(
				(slot: any) => slot.startDate === selectedDate,
			);

		if (selectedTourId)
			slots = slots.filter(
				(slot: any) => slot.tourId === Number(selectedTourId),
			);

		// filter unique timeslots.
		slots = slots.filter((slot: any, index: any, self: any) => {
			const firstIndex = self.findIndex(
				(indexSlot: any) => indexSlot.startTime === slot.startTime,
			);
			return firstIndex === index;
		});
		return slots;
	}, [selectedDate, selectedTourId, pricing]);

	const selectFirstAvailableTimeSlot = useCallback(
		(selectedTime: any) => {
			const selectedTimeSlot = availableTimeSlots.find(
				(inv: any) =>
					inv?.availability !== 'CLOSED' &&
					inv?.startTime === selectedTime,
			);

			if (selectedTimeSlot) return; // valid selectedTime -> retain selection

			const cachedTime = validateTimeSelection(
				pricing,
				readDateSelection(id),
				readTimeSelection(id),
			);
			const timeSlot = availableTimeSlots.find(
				(inv: any) => inv?.availability !== 'CLOSED',
			);
			if (timeSlot) {
				onTimeSlotClick({
					selectedTimeKey: cachedTime || timeSlot?.startTime,
					defaultSelection: true,
				});
			}
		},
		[availableTimeSlots, pricing, id, onTimeSlotClick],
	);

	const sendAnalyticsEvent = () => {
		const { selectedDate, selectedTourId } = booking;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		if (selectedDate) {
			const structuredTimeList = getStructuredTimeList(
				availableTimeSlots,
				pricing,
				isSeatmapFlow,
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
	};

	useEffect(() => {
		// We auto select first available time slot if selected date or time changes.
		const {
			selectedDate: currSelDate,
			selectedTourId: currSelTourId,
			selectedTime: curSelectedTime,
		} = booking;

		sendAnalyticsEvent();
		const shouldAutoSelect = availableTimeSlots.length === 1;

		if (shouldAutoSelect && currSelTourId && currSelDate) {
			selectFirstAvailableTimeSlot(curSelectedTime);
		}
	}, [selectedDate]);

	if (isPriceFetchInProgress)
		return (
			<LoaderContainer>
				<InlineLoader />
			</LoaderContainer>
		);

	const getTimeSlotItems = () => {
		const { currency } = pricing;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);
		const { selectedTime } = booking;

		return availableTimeSlots.map((slot, index: any) => {
			const { startTime: slotTimeKey } = slot;
			const { endTime, duration } = getSchedule(tour, slot);
			const isActive = slotTimeKey === selectedTime;
			const priceTag = getPriceTag(slot, currency);
			const inventoryType = getInventoryType(tour);
			const openCloseTime = getOpenCloseTime(
				slotTimeKey,
				endTime,
				inventoryType,
			);

			return (
				<TimeListItem
					key={index}
					timeSlot={slotTimeKey}
					isActive={isActive}
					priceTag={priceTag}
					singleTimeSlotMode={availableTimeSlots?.length === 1}
					hasSingleVariant={hasSingleVariant}
					onDropDownItemSelect={
						isActive
							? undefined
							: selectedTimeKey =>
									onTimeSlotClick({ selectedTimeKey })
					}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={slot}
					tour={tour}
				/>
			);
		});
	};

	return (
		<TimeListContainer className='time-list'>
			<TimeListWrapper>{getTimeSlotItems()}</TimeListWrapper>
		</TimeListContainer>
	);
};

export default DynamicTimeList;
