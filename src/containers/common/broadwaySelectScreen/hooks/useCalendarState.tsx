import { useCallback, useEffect, useState } from 'react';

import { trackEvent } from 'Utils/analytics';
import { getTotalGuestCount } from 'Utils/bookingUtils';

export const useCalendarState = (booking: {
	selectedDate: string | null;
	selectedTime: string | null;
}) => {
	const [isCalendarOpen, setIsCalendarOpen] = useState(
		!booking?.selectedDate ||
			!booking?.selectedTime ||
			!getTotalGuestCount(booking),
	);
	const closeCalendar = useCallback(() => {
		if (
			!booking.selectedDate ||
			!booking.selectedTime ||
			!getTotalGuestCount(booking)
		) {
			trackEvent({
				eventName: 'Dead Click Captured',
				'Field Name': 'Calendar',
			});
			return;
		}
		setIsCalendarOpen(false);
	}, [booking]);

	const toggleCalendar = useCallback((value: boolean) => {
		setIsCalendarOpen(value);
	}, []);

	useEffect(() => {
		if (!booking.selectedDate) {
			setIsCalendarOpen(true);
		}
	}, [booking.selectedDate]);

	return { isCalendarOpen, toggleCalendar, closeCalendar };
};
