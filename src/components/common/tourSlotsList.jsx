import React from 'react';
import PropTypes from 'prop-types';

import { getScheduleInfo, getTimeSlot } from 'Utils/bookingUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';

class TourSlotsList extends React.PureComponent {
	static propTypes = {
		pricing: PropTypes.object,
		date: PropTypes.string,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		filteredTime: PropTypes.string,
		onTourHover: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		showScheduleInfo: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.sortedTourSlotsProps = this.getSortedTourSlotsProps(this.props);
	}

	componentDidMount() {
		this.sortedTourSlotsProps = this.getSortedTourSlotsProps(this.props);
	}

	UNSAFE_componentWillUpdate(nextProps) {
		this.sortedTourSlotsProps = this.getSortedTourSlotsProps(nextProps);
	}

	getSortedTourSlotsProps(props) {
		const {
			pricing,
			date,
			onSlotChange,
			filteredTime,
			showScheduleInfo,
			highlightedTourId,
			availableSeatsMap,
		} = props;
		const { availabilities, tours } = pricing;
		const toursWithSlotsProps = tours.map(tour => {
			const tourId = tour?.id;
			const times = getDistinctTimes(availabilities, {
				date,
				tourId,
			});
			const timeSlots = times
				.map(time =>
					getTimeSlot(
						pricing,
						{ date, time, tourId },
						availableSeatsMap,
					),
				)
				.filter(timeSlot => {
					const { priceTag } = timeSlot;
					return priceTag;
				});
			let scheduleInfo = '';
			if (times.length > 0) {
				const selectedTourId = tourId;
				const selectedDate = date;
				const selectedTime = times?.[0]; // for schedule info to get the end time
				scheduleInfo = getScheduleInfo(
					{ selectedDate, selectedTime, selectedTourId },
					pricing,
				);
			}

			return {
				tour,
				scheduleInfo,
				filteredTime,
				timeSlots,
				showTour: tours.length > 1,
				onSlotChange,
				showScheduleInfo,
				isHighlighted: tourId === highlightedTourId,
			};
		});

		return toursWithSlotsProps.sort((a, b) => {
			const getMinPriceForTourSlots = tourSlots =>
				tourSlots.timeSlots
					.map(timeSlot => timeSlot?.priceTag?.price)
					.reduce(
						(minPrice, curPrice) =>
							minPrice > curPrice ? curPrice : minPrice,
						10000000,
					);

			if (
				a.timeSlots
					.map(timeSlot => timeSlot?.time)
					.filter(time => !filteredTime || filteredTime === time)
					.length === 0
			) {
				return 1;
			} else if (
				b.timeSlots
					.map(timeSlot => timeSlot?.time)
					.filter(time => !filteredTime || filteredTime === time)
					.length === 0
			) {
				return -1;
			}

			return getMinPriceForTourSlots(a) - getMinPriceForTourSlots(b);
		});
	}
}

export default TourSlotsList;
