import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import { InlineLoader } from 'Components/common/pageLoader';
import TimeListItem from 'Components/common/timeListItem';

import { trackEvent } from 'Utils/analytics';
import {
	getInventoryType,
	getSchedule,
	isSingleTourProduct,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import { getPriceTag, getStructuredTimeList } from 'Utils/pricingUtils';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
} from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { setBookingSlot, setBookingTime } from 'Actions/booking';

import { BOOKING_FLOW_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';

const TimeListWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.2rem;
	width: 100%;
`;

const TimeListContainer = styled.div`
	padding-bottom: 6.2rem;
`;

const LoaderContainer = styled.div`
	display: grid;
	justify-content: center;
	align-items: center;
	min-height: 20rem;
`;

const DynamicTimeListElements = props => {
	const { booking, pricing, tour, isPriceFetchInProgress } = props;
	const { selectedDate, selectedTime, selectedTourId } = booking;

	const selectFirstAvailableTimeSlot = selectedTime => {
		const { id, pricing } = props;
		const selectedTimeSlot = availableTimeSlots.find(
			inv =>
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
			inv => inv?.availability !== 'CLOSED',
		);
		if (timeSlot) {
			onTimeSlotClick({
				selectedTimeKey: cachedTime || timeSlot?.startTime,
				defaultSelection: true,
			});
		}
	};

	const sendAnalyticsEvent = () => {
		const { id, booking, pricing, isSeatmapFlow } = props;
		const { selectedDate, selectedTourId } = booking;
		const { inventoryStructure } = pricing;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		if (selectedDate) {
			const structuredTimeList = getStructuredTimeList(
				availableTimeSlots,
				pricing,
				isSeatmapFlow,
			);
			const tourFlowType = isMultiTour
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

	React.useEffect(() => {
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

	const onTimeSlotClick = ({ selectedTimeKey, defaultSelection }) => {
		const { id, pricing, onSelectTimeSlot } = props;
		onSelectTimeSlot({
			id,
			time: selectedTimeKey,
			tourId: selectedTourId,
			pricing,
			defaultSelection,
		});
	};

	const availableTimeSlots = React.useMemo(() => {
		const { availabilities } = pricing;
		let slots = availabilities;

		if (selectedDate)
			slots = slots.filter(slot => slot.startDate === selectedDate);

		if (selectedTourId)
			slots = slots.filter(
				slot => slot.tourId === Number(selectedTourId),
			);

		// filter unique timeslots.
		slots = slots.filter((slot, index, self) => {
			const firstIndex = self.findIndex(
				indexSlot => indexSlot.startTime === slot.startTime,
			);
			return firstIndex === index;
		});
		return slots;
	}, [selectedDate, selectedTourId, pricing]);

	if (isPriceFetchInProgress)
		return (
			<LoaderContainer>
				<InlineLoader />
			</LoaderContainer>
		);

	const getTimeSlotItems = () => {
		const { currency, inventoryStructure } = pricing;
		const isSingleTour = isSingleTourProduct(inventoryStructure);
		const { selectedTime } = booking;

		return availableTimeSlots.map((slot, index) => {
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
					isSingleTour={isSingleTour}
					onDropDownItemSelect={
						isActive
							? null
							: selectedTimeKey =>
									onTimeSlotClick({ selectedTimeKey })
					}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={slot}
					inventoryStructure={inventoryStructure}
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

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.id;
	const booking = getBooking(state, id);
	const pricing = getPricing(state, id);
	const { selectedTourId, selectedDate } = booking;
	const { tours, inventoryMapByDate } = pricing;

	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	let tour = tours?.[0] ?? {};
	if (selectedDate && !selectedTourId) {
		const selectedDateTour = inventoryMapByDate[selectedDate]?.[0];
		tour = tours.find(tour => Number(selectedDateTour?.tourId) === tour.id);
	}
	if (selectedTourId) {
		tour = tours.find(tour => Number(selectedTourId) === tour.id);
	}
	return {
		pricing,
		booking,
		tour,
		isPriceFetchInProgress,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onSelectTimeSlot({ id, time, pricing, tourId, defaultSelection }) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
		dispatch(setBookingSlot({ id, time, pricing, tourId }));
	},
});

const DynamicTimeList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(DynamicTimeListElements);

export default DynamicTimeList;
