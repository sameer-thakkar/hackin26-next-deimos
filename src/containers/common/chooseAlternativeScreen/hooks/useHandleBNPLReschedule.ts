import { useEffect } from 'react';
import dayjs from 'dayjs';

import { useAppDispatch } from 'Hooks/useAppDispatch';

import { removeDateFromInventory } from 'Actions/calendar';

interface useHandleBNPLRescheduleProps {
	booking: any;
	inventoryData: any;
	id: string;
}

export const useHandleBNPLReschedule = ({
	booking,
	inventoryData,
	id,
}: useHandleBNPLRescheduleProps) => {
	const dispatch = useAppDispatch();
	const bnplDetail = booking?.itineraryDetails?.bnpl;
	const isBNPLBooking = !!bnplDetail;

	const cancellableUptoInMinutes =
		booking?.itineraryDetails?.cancellationPolicy?.[booking.bookingId]
			?.cancellableUpTo;

	const chargeCancellationDeadlineHours =
		booking?.itineraryDetails?.bnpl?.chargeBeforeCancellationDeadlineHours;

	const firstEligibleDate = inventoryData?.sortedInventoryDates?.find(
		(date: string) =>
			dayjs().toDate() <=
			dayjs(date)
				.subtract(cancellableUptoInMinutes, 'minute')
				.subtract(chargeCancellationDeadlineHours, 'hour')
				.toDate(),
	);

	useEffect(() => {
		if (!isBNPLBooking) return;
		/**
		 * We will not filter inventory dates if the BNPL charge has been Successful or is in progress
		 */
		if (
			bnplDetail?.status !== 'SCHEDULED' ||
			bnplDetail?.isScheduledChargeInProgress
		) {
			return;
		}

		Object.keys(inventoryData?.inventoryMap).forEach((date: string) => {
			if (dayjs(date).isBefore(dayjs(firstEligibleDate))) {
				dispatch(removeDateFromInventory({ id, date }));
			}
		});
	}, [inventoryData, firstEligibleDate, isBNPLBooking, id, dispatch]);
};
