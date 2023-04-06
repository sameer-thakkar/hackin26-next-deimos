import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { getTimeSlot } from 'Utils/bookingUtils';
import { log } from 'Utils/logUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { scrollTo } from 'Utils/scrollUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { setBookingSlot } from 'Actions/booking';

import TimeSlot from './timeSlot';

type TimeSlotSelectionElementsProps = {
	product?: any;
	pricing?: any;
	booking?: any;
	location?: any;
	onSlotSelected?: (...args: any[]) => any;
	onStageChange?: (...args: any[]) => any;
};

/**
 * Takes care of time slot selection after the date
 * and moving the user to the checkout page
 * Intended to show up only if there is a single tour
 * for the product and it has multiple time slots
 */
class TimeSlotSelectionElements extends React.Component<TimeSlotSelectionElementsProps> {
	componentDidMount() {
		// @ts-expect-error TS(2554): Expected 1-3 arguments, but got 0.
		scrollTo();
	}

	onTimeSlotClick = (timeSlot: any) => {
		const { product, pricing, onSlotSelected, onStageChange } = this.props;
		const { time } = timeSlot;
		const tourId = this.getTourId();
		const variantId = this.getVariantId();
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onSlotSelected(product, pricing, tourId, time);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
			.map((time: any) =>
				getTimeSlot(pricing, { date, time, tourId }, undefined),
			)
			.filter(({ priceTag }: any) => priceTag);
	}

	render() {
		return (
			<div className='time-slot-selection-wrapper'>
				{this.getTimeSlots().map((timeSlot: any, index: any) => (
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

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
});

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7006): Parameter 'product' implicitly has an 'any' type.
	onSlotSelected(product, pricing, tourId, time) {
		const { id } = product;
		dispatch(setBookingSlot({ id, pricing, tourId, time }));
	},
});

const TimeSlotSelection = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(TimeSlotSelectionElements),
);

export default TimeSlotSelection;
