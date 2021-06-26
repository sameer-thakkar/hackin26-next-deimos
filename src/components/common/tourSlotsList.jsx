import React from 'react';
import PropTypes from 'prop-types';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { getScheduleInfo, getTimeSlot } from 'Utils/bookingUtils';

class TourSlotsList extends React.PureComponent {
	static propTypes = {
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		filteredTime: PropTypes.string,
		onSlotChange: PropTypes.func.isRequired,
		onTourHover: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		showScheduleInfo: PropTypes.bool.isRequired,
	};

	constructor(props) {
		super(props);
		this.sortedTourSlotsProps = this.getSortedTourSlotsProps(this.props);
	}

	componentDidMount() {
		this.sortedTourSlotsProps = this.getSortedTourSlotsProps(this.props);
	}

	componentWillUpdate(nextProps) {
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
		const { inventoryList, tours } = pricing;
		const toursWithSlotsProps = tours.map(tour => {
			const tourId = tour.get('id');
			const times = getDistinctTimes(inventoryList, {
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
			if (times.size > 0) {
				const selectedTourId = tourId;
				const selectedDate = date;
				const selectedTime = times.get(0); // for schedule info to get the end time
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
				showTour: tours.size > 1,
				onSlotChange,
				showScheduleInfo,
				isHighlighted: tourId === highlightedTourId,
			};
		});

		return toursWithSlotsProps.sort((a, b) => {
			const getMinPriceForTourSlots = tourSlots =>
				tourSlots.timeSlots
					.map(timeSlot => timeSlot.get('priceTag').get('price'))
					.reduce(
						(minPrice, curPrice) =>
							minPrice > curPrice ? curPrice : minPrice,
						10000000,
					);

			if (
				a.timeSlots
					.map(timeSlot => timeSlot.get('time'))
					.filter(time => !filteredTime || filteredTime === time)
					.size === 0
			) {
				return 1;
			} else if (
				b.timeSlots
					.map(timeSlot => timeSlot.get('time'))
					.filter(time => !filteredTime || filteredTime === time)
					.size === 0
			) {
				return -1;
			}

			return getMinPriceForTourSlots(a) - getMinPriceForTourSlots(b);
		});
	}
}

export default TourSlotsList;
