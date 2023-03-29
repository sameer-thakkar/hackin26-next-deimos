import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import { getTimeSlot } from 'Utils/bookingUtils';
import { log } from 'Utils/logUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { scrollTo } from 'Utils/scrollUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { setBookingSlot } from 'Actions/booking';

import TimeSlot from './timeSlot';

/**
 * Takes care of time slot selection after the date
 * and moving the user to the checkout page
 * Intended to show up only if there is a single tour
 * for the product and it has multiple time slots
 */
class TimeSlotSelectionElements extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		onSlotSelected: PropTypes.func,
		onStageChange: PropTypes.func,
	};

	componentDidMount() {
		scrollTo();
	}

	onTimeSlotClick = timeSlot => {
		const { product, pricing, onSlotSelected, onStageChange } = this.props;
		const { time } = timeSlot;
		const tourId = this.getTourId();
		const variantId = this.getVariantId();
		onSlotSelected(product, pricing, tourId, time);
		onStageChange(tourId, variantId, true);
	};

	getTourId = () => this.props.pricing?.tours?.[0]?.id;

	getVariantId = () => this.props.pricing?.tours?.[0]?.variantId;

	getTimeSlots() {
		const { pricing, booking } = this.props;
		const { availabilities } = pricing;
		const { selectedDate: date } = booking;
		const tourId = this.getTourId();
		const times = getDistinctTimes(availabilities, {
			date,
			tourId,
		});
		log('distinct times for', date, tourId, times);
		return times
			.map(time => getTimeSlot(pricing, { date, time, tourId }))
			.filter(({ priceTag }) => priceTag);
	}

	render() {
		return (
			<div className='time-slot-selection-wrapper'>
				{this.getTimeSlots().map((timeSlot, index) => (
					<TimeSlot
						key={index}
						timeSlot={timeSlot}
						onClick={() => this.onTimeSlotClick(timeSlot)}
					/>
				))}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
});

const mapDispatchToProps = dispatch => ({
	onSlotSelected(product, pricing, tourId, time) {
		const { id } = product;
		dispatch(setBookingSlot({ id, pricing, tourId, time }));
	},
});

const TimeSlotSelection = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(TimeSlotSelectionElements),
);

export default TimeSlotSelection;
