import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { setBookingSlot, setBookingTime } from 'Actions/booking';
import {
	getBooking,
	getPricing,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { getPriceTag, getStructuredTimeList } from 'Utils/pricingUtils';
import {
	getInventoryType,
	getSchedule,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { trackEvent } from 'Utils/analytics';
import PageLoader from 'Components/common/pageLoader';
import { BOOKING_FLOW_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';
import TimeListItem from 'Components/common/timeListItemRevamped';
import { getOpenCloseTime } from 'Utils/tourUtils';

const TimeListWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.2rem;
	width: 100%;
`;

const TimeListContainer = styled.div`
	padding-bottom: 6.2rem;
`;

class VerticalTimeList extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onTimeChange: PropTypes.func,
		tour: PropTypes.object,
		showFrom: PropTypes.object,
		isSeatmapFlow: PropTypes.bool,
		isDigitalExperienceCity: PropTypes.bool,
	};

	componentDidMount() {
		const {
			booking: { selectedTime },
		} = this.props;
		this.sendAnalyticsEvent();
		this.selectFirstAvailableTimeSlot(selectedTime);
	}

	componentDidUpdate(prevProps) {
		// We auto select first available time slot if selected date or time changes.
		const {
			booking: {
				selectedDate: currSelDate,
				selectedTourId: currSelTourId,
				selectedTime: curSelectedTime,
			},
		} = this.props;
		const {
			booking: {
				selectedDate: prevSelDate,
				selectedTourId: prevSelTourId,
			},
		} = prevProps;
		const shouldAutoSelectAgain =
			currSelDate !== prevSelDate || currSelTourId !== prevSelTourId;
		if (currSelDate !== prevSelDate) {
			this.sendAnalyticsEvent();
		}
		if (shouldAutoSelectAgain && currSelTourId && currSelDate) {
			this.selectFirstAvailableTimeSlot(curSelectedTime);
		}
	}

	onTimeSlotClick = selectedTimeKey => {
		const { id, pricing, onTimeChange } = this.props;
		onTimeChange({
			id,
			time: selectedTimeKey,
			tourId: this.getSelectedTourId(),
			pricing,
		});
	};

	getSelectedTourId = () => this.props.booking.get('selectedTourId');

	getSelectedDate = () => this.props.booking.get('selectedDate');

	getTimeSlots = () => {
		// TODO: They have to be sorted in such a way that available slots always precede unavailable slots
		const { pricing } = this.props;
		const tourId = this.getSelectedTourId();
		const selectedDate = this.getSelectedDate();
		if (
			tourId &&
			pricing.hasIn(['inventoryMap', selectedDate, String(tourId)])
		) {
			return pricing.getIn([
				'inventoryMap',
				selectedDate,
				String(tourId),
			]);
		}
		return new List();
	};

	getTimeSlotHTML() {
		const { tour, pricing, booking } = this.props;
		const { currency, priceProfileMap, inventoryStructure } = pricing;
		const isSingleTour = isSingleTourProduct(inventoryStructure);
		const { selectedTime } = booking;
		const timeSlots = this.getTimeSlots();

		return timeSlots.map((slot, index) => {
			const { startTime: slotTimeKey } = slot;
			const { endTime, duration } = getSchedule(tour, slot);
			const isActive = slotTimeKey === selectedTime;
			const priceTag = getPriceTag(slot, priceProfileMap, currency);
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
					singleTimeSlotMode={timeSlots?.size === 1}
					isSingleTour={isSingleTour}
					onDropDownItemSelect={
						isActive ? null : this.onTimeSlotClick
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
	}

	selectFirstAvailableTimeSlot(selectedTime) {
		const selectedTimeSlot = this.getTimeSlots().find(
			inv =>
				inv.get('availability') !== 'CLOSED' &&
				inv.get('startTime') === selectedTime,
		);
		if (selectedTimeSlot) return; // valid selectedTime -> retain selection
		const timeSlot = this.getTimeSlots().find(
			inv => inv.get('availability') !== 'CLOSED',
		);
		if (timeSlot) {
			this.onTimeSlotClick(timeSlot.get('startTime'));
		}
	}

	sendAnalyticsEvent = () => {
		const { id, booking, pricing, isSeatmapFlow } = this.props;
		const { selectedDate, selectedTourId } = booking;
		const { inventoryStructure } = pricing;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		if (selectedDate) {
			const structuredTimeList = getStructuredTimeList(
				this.getTimeSlots(),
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

	render() {
		const {
			booking: { selectedTourId },
			isDigitalExperienceCity,
		} = this.props;
		if (!selectedTourId) {
			return <PageLoader />;
		}
		const timezoneSuffix = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';

		return (
			<TimeListContainer className='time-list'>
				<Conditional if={isDigitalExperienceCity}>
					<LSpan className='timezone-info'>
						{strings.formatString(
							strings.TIMELIST_TIMEZONE_DISCLAIMER,
							timezoneSuffix,
						)}
					</LSpan>
				</Conditional>
				<TimeListWrapper>{this.getTimeSlotHTML()}</TimeListWrapper>
			</TimeListContainer>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.id;
	const isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
		state,
	);
	const booking = getBooking(state, id);
	const pricing = getPricing(state, id);
	const { selectedTourId } = booking;
	const tour = pricing.getIn(['tourMap', `${selectedTourId}`, 0]);
	return {
		pricing,
		booking,
		tour,
		isDigitalExperienceCity,
	};
};

const mapDispatchToProps = dispatch => ({
	onTimeChange({ id, time, pricing, tourId }) {
		dispatch(setBookingTime({ id, time }));
		dispatch(setBookingSlot({ id, time, pricing, tourId }));
	},
});

const TimeList = connect(mapStateToProps, mapDispatchToProps)(VerticalTimeList);

export default TimeList;
