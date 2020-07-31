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
import { trackEvent } from 'Utils/analytics';
import TimeListItem from 'Components/mobile/timeListItem';
import DurationText from 'Components/mobile/durationText';
import OpenCloseTime from 'Components/mobile/openCloseTime';
import PageLoader from 'Components/common/pageLoader';
import {
	BOOKING_FLOW_TYPE,
	INVENTORY_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import DateUtils from 'Utils/dateUtils';

class VerticalTimeList extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onTimeChange: PropTypes.func.isRequired,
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
		const {
			tour,
			pricing,
			booking,
			isSeatmapFlow,
			isDigitalExperienceCity,
		} = this.props;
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
					showTimezone={isDigitalExperienceCity}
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
			console.log("ye aaya", startTime, endTime, duration);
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
			trackEvent({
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
			isDigitalExperienceCity,
		} = this.props;
		if (!selectedTourId) {
			return <PageLoader />;
		}
		const timezoneSuffix = isDigitalExperienceCity
			? DateUtils.getLocalTimezoneSuffix()
			: '';

		return (
			<div className='time-list'>
				<Conditional if={isDigitalExperienceCity}>
					<LSpan className='timezone-info'>
						{strings.formatString(
							strings.TIMELIST_TIMEZONE_DISCLAIMER,
							timezoneSuffix,
						)}
					</LSpan>
				</Conditional>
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
	const isDigitalExperienceCity = StateUtils.isDigitalExperienceCity(state);
	const booking = StateUtils.getBooking(state, id);
	const pricing = StateUtils.getPricing(state, id);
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
