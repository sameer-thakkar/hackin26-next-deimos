import React from 'react';
import PropTypes from 'prop-types';
import PricingUtils from 'Utils/pricingUtils';
import BookingUtils from 'Utils/bookingUtils';

class VariantSlotsList extends React.PureComponent {
	static propTypes = {
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		filteredTime: PropTypes.string,
		onSlotChange: PropTypes.func.isRequired,
		onVariantHover: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		showScheduleInfo: PropTypes.bool.isRequired,
	};

	constructor(props) {
		super(props);
		this.sortedVariantSlotsProps = this.getSortedVariantSlotsProps(
			this.props,
		);
	}

	componentDidMount() {
		this.sortedVariantSlotsProps = this.getSortedVariantSlotsProps(
			this.props,
		);
	}

	componentWillUpdate(nextProps) {
		this.sortedVariantSlotsProps = this.getSortedVariantSlotsProps(
			nextProps,
		);
	}

	getSortedVariantSlotsProps(props) {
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
		const variantsWithSlotsProps = tours.map(tour => {
			const tourId = tour.get('id');
			const times = PricingUtils.getDistinctTimes(inventoryList, {
				date,
				tourId,
			});
			const timeSlots = times
				.map(time =>
					BookingUtils.getTimeSlot(
						pricing,
						{ date, time, tourId },
						availableSeatsMap,
					),
				)
				.filter((timeSlot) => {
					const {priceTag} = timeSlot;
					return priceTag
				});
			let scheduleInfo = '';
			if (times.size > 0) {
				const selectedTourId = tourId;
				const selectedDate = date;
				const selectedTime = times.get(0); // for schedule info to get the end time
				scheduleInfo = BookingUtils.getScheduleInfo(
					{ selectedDate, selectedTime, selectedTourId },
					pricing,
				);
			}
			return {
				tour,
				scheduleInfo,
				filteredTime,
				timeSlots,
				showVariant: tours.size > 1,
				onSlotChange,
				showScheduleInfo,
				isHighlighted: tourId === highlightedTourId,
			};
		});
		return variantsWithSlotsProps.sort((a, b) => {
			const getMinPriceForVariantSlots = variantSlots =>
				variantSlots.timeSlots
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

			return (
				getMinPriceForVariantSlots(a) - getMinPriceForVariantSlots(b)
			);
		});
	}
}

export default VariantSlotsList;
