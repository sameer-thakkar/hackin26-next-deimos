import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getDistinctTimes } from 'Utils/pricingUtils';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
} from 'Utils/stateUtils';

import {
	setBookingPeople,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

const useSelectionState = ({ id, isBroadwayTimeSlot }: any) => {
	const pricing = useSelector(state => getPricing(state, id));
	const booking = useSelector(state => getBooking(state, id));
	const isPriceFetchInProgress = useSelector(state =>
		getPriceFetchingStatus(state, id),
	);

	const { selectedTime, selectedDate } = booking ?? {};
	const { availabilities } = pricing ?? {};

	const dispatch = useDispatch();

	useEffect(() => {
		if (selectedDate && isBroadwayTimeSlot) {
			const allTimes = availabilities
				? getDistinctTimes(availabilities, {
						date: selectedDate,
				  })
				: [];

			if (!allTimes?.includes(selectedTime)) {
				dispatch(setBookingTime({ id, time: null }));
				dispatch(
					setBookingPeople({
						id,
						pricing,
						people: {
							selectionMap: null,
							groupSize: null,
						},
					}),
				);
				dispatch(
					setBookingTourId({
						id,
						tourId: null,
						defaultSelection: true,
					}),
				);
				dispatch(
					setBookingVariantId({
						id,
						variantId: null,
						defaultSelection: true,
					}),
				);
			}
		}
	}, [selectedDate, pricing, isPriceFetchInProgress]);
};

export default useSelectionState;
