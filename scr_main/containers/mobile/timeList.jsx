import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { setBookingSlot, setBookingTime } from 'Actions/booking';
import StateUtils from 'Utils/stateUtils';
import PricingUtils from 'Utils/pricingUtils';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import {
	getSchedule,
	isFlexiStart,
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
import Analytics from 'Utils/analytics';
import TimeListItem from 'Components/mobile/timeListItem';
import DurationText from 'Components/mobile/durationText';
import OpenCloseTime from 'Components/mobile/openCloseTime';
import PageLoader from 'Components/core/common/pageLoader';
import {
	BOOKING_FLOW_TYPE,
	INVENTORY_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';

class VerticalTimeList extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		tour: PropTypes.object,
		showFrom: PropTypes.object,
		isSeatmapFlow: PropTypes.bool,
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
			tourId: this.getSelectedVariantId(),
			pricing,
		});
	};

	getSelectedVariantId = () => this.props.booking.get('selectedTourId');

	getSelectedDate = () => this.props.booking.get('selectedDate');

	getTimeSlots = () => {
		// TODO: They have to be sorted in such a way that available slots always precede unavailable slots
		const { pricing } = this.props;
		const variantId = this.getSelectedVariantId();
		const selectedDate = this.getSelectedDate();
		if (
			variantId &&
			pricing.hasIn(['inventoryMap', selectedDate, String(variantId)])
		) {
			return pricing.getIn([
				'inventoryMap',
				selectedDate,
				String(variantId),
			]);
		}
		return new List();
	};

	getTimeSlotHTML() {
		const { tour, pricing, booking, isSeatmapFlow } = this.props;
		const { currency, priceProfileMap, inventoryStructure } = pricing;
		const { selectedTime } = booking;
		const timeSlots = this.getTimeSlots();
		const isFlexibleStart = isFlexiStart(tour);
		return timeSlots.map((inventory, index) => {
			const { startTime: slotTimeKey } = inventory;
			const isActive = slotTimeKey === selectedTime;
			const priceTag = PricingUtils.getPriceTag(
				inventory,
				priceProfileMap,
				currency,
			);
			return (
				<TimeListItem
					key={index}
					timeSlotKey={slotTimeKey}
					inventory={inventory}
					tour={tour}
					isSeatmapFlow={isSeatmapFlow}
					isActive={isActive}
					priceTag={priceTag}
					isFlexibleStart={isFlexibleStart}
					onTimeSlotClick={this.onTimeSlotClick}
					inventoryStructure={inventoryStructure}
				/>
			);
		});
	}

	getExtraInfoInSpecialCases = () => {
		const {
			pricing: { inventoryStructure, inventoryMap },
			tour,
		} = this.props;
		if (isSingleVariantProduct(inventoryStructure)) {
			const variantId = this.getSelectedVariantId();
			const selectedDate = this.getSelectedDate();
			/* Supply the first inventory assuming the data for all times available will be same when Single Variant Case */
			const inventory = inventoryMap.getIn([
				selectedDate,
				String(variantId),
				0,
			]);
			const { inventoryType } = tour;
			const { startTime, endTime, duration } = getSchedule(
				tour,
				inventory,
			);
			if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION) {
				return (
					<div className='extra-info-time-list-top'>
						<DurationText
							duration={duration}
							inventoryType={inventoryType}
						/>
					</div>
				);
			} else if (
				inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
			) {
				return (
					<div className='extra-info-time-list-top'>
						<OpenCloseTime
							startTime={startTime}
							endTime={endTime}
							inventoryType={inventoryType}
						/>
					</div>
				);
			}
		}
		return null;
	};

	selectFirstAvailableTimeSlot(selectedTime) {
		const selectedTimeSlot = this.getTimeSlots().find(
			inv =>
				inv.get('availability') !== 'CLOSED' &&
				inv.get('startTime') === selectedTime,
		);
		if (selectedTimeSlot) {
			// valid selectedTime -> retain selection
			return;
		}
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
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		if (selectedDate) {
			const structuredTimeList = PricingUtils.getStructuredTimeList(
				this.getTimeSlots(),
				pricing,
				isSeatmapFlow,
			);
			const variantFlowType = isMultiVariant
				? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
				: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
			const flowType = isSeatmapFlow
				? BOOKING_FLOW_TYPE.SEATMAP
				: variantFlowType;
			// Analytics Mobile Events # TimeSlots Viewed : Variant Flow and SeatMap Flow
			Analytics.trackEvent({
				eventName: 'TimeSlots Viewed',
				tourGroupId: id,
				date: selectedDate,
				variantId: selectedTourId,
				timeSlots: structuredTimeList,
				flowType,
			});
		}
	};

	render() {
		const {
			booking: { selectedTourId },
		} = this.props;
		if (!selectedTourId) {
			return <PageLoader />;
		}
		return (
			<div className='time-list'>
				{this.getExtraInfoInSpecialCases()}
				{this.getTimeSlotHTML()}
				{this.getTimeSlots().size > 5 ? (
					<div className='padding-div' />
				) : null}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.id;
	const booking = StateUtils.getBooking(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const { selectedTourId } = booking;
	const tour = pricing.getIn(['tourMap', `${selectedTourId}`, 0]);
	return {
		pricing,
		booking,
		tour,
	};
};

const mapDispatchToProps = dispatch => ({
	onTimeChange({ id, time, pricing, tourId }) {
		dispatch(setBookingTime({ id, time }));
		dispatch(setBookingSlot({ id, time, pricing, tourId }));
	},
});

const TimeList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(VerticalTimeList);

export default TimeList;
