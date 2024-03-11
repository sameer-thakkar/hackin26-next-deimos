import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { getNearestDateWithFromAirportTour } from 'Utils/sharedAirportTransfer/stateTransformationUtils';

import { setBookingDate } from 'Actions/booking';

export const useUpdateBookingDateIfNotSelected = ({
	productId,
	firstSortedInventoryDate,
	selectedDateFromBooking,
	pricing,
}: {
	productId: string;
	firstSortedInventoryDate: Date;
	selectedDateFromBooking: Date;
	pricing: any;
}) => {
	const dispatch = useDispatch();

	useEffect(() => {
		if (selectedDateFromBooking) {
			return;
		}

		const dateToSelect =
			getNearestDateWithFromAirportTour(
				pricing?.tours,
				pricing?.availabilities,
			) || firstSortedInventoryDate;

		dispatch(
			setBookingDate({
				id: productId,
				date: dateToSelect,
			}),
		);
	}, [
		dispatch,
		productId,
		firstSortedInventoryDate,
		selectedDateFromBooking,
	]);
};
