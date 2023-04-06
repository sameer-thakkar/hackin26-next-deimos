import React from 'react';

import { getScheduleInfo, getTimeSlot } from 'Utils/bookingUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';

type Props = {
	pricing?: any;
	date?: string;
	highlightedTourId?: number;
	clickedTourId?: number;
	filteredTime?: string;
	onTourHover?: (...args: any[]) => any;
	availableSeatsMap?: any;
	showScheduleInfo?: boolean;
};

class TourSlotsList extends React.PureComponent<Props> {
	constructor(props: Props) {
		super(props);
		(this as any).sortedTourSlotsProps = this.getSortedTourSlotsProps(
			this.props,
		);
	}

	componentDidMount() {
		(this as any).sortedTourSlotsProps = this.getSortedTourSlotsProps(
			this.props,
		);
	}

	UNSAFE_componentWillUpdate(nextProps: any) {
		(this as any).sortedTourSlotsProps =
			this.getSortedTourSlotsProps(nextProps);
	}

	getSortedTourSlotsProps(props: any) {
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
		const toursWithSlotsProps = tours.map((tour: any) => {
			const tourId = tour?.id;
			const times = getDistinctTimes(availabilities, {
				date,
				tourId,
			});
			const timeSlots = times
				.map((time: any) =>
					getTimeSlot(
						pricing,
						{ date, time, tourId },
						availableSeatsMap,
					),
				)
				.filter((timeSlot: any) => {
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

		return toursWithSlotsProps.sort((a: any, b: any) => {
			const getMinPriceForTourSlots = (tourSlots: any) =>
				tourSlots.timeSlots
					.map((timeSlot: any) => timeSlot?.priceTag?.price)
					.reduce(
						(minPrice: any, curPrice: any) =>
							minPrice > curPrice ? curPrice : minPrice,
						10000000,
					);

			if (
				a.timeSlots
					.map((timeSlot: any) => timeSlot?.time)
					.filter(
						(time: any) => !filteredTime || filteredTime === time,
					).length === 0
			) {
				return 1;
			} else if (
				b.timeSlots
					.map((timeSlot: any) => timeSlot?.time)
					.filter(
						(time: any) => !filteredTime || filteredTime === time,
					).length === 0
			) {
				return -1;
			}

			return getMinPriceForTourSlots(a) - getMinPriceForTourSlots(b);
		});
	}
}

export default TourSlotsList;
