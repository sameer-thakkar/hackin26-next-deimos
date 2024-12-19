import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import type { Booking } from 'src/types/booking';
import type { Pricing } from 'src/types/pricing';

import { getSelectedInventory } from 'Utils/bookingUtils';
import { getProduct } from 'Utils/stateUtils';

export const useIsCancellationBeforeInsuranceDeadline = ({
	productId,
	cancellationDeadlineMinutes,
	pricing,
	booking,
}: {
	productId: string;
	cancellationDeadlineMinutes: number;
	pricing: Pricing;
	booking: Booking;
}) => {
	const productTimezone = useSelector(
		state => getProduct(state, productId)?.city?.timeZone,
	);

	const { selectedDate } = booking || {};

	const selectedInventory = getSelectedInventory(pricing, booking);

	const timeToCheck = selectedInventory?.startTime;

	const experienceTime = dayjs(selectedDate + timeToCheck);

	// Get deadline time in product timezone
	const deadlineTime = experienceTime.subtract(
		cancellationDeadlineMinutes,
		'minutes',
	);

	// Check if current time (product) is before deadline time
	const currentTime = dayjs().tz(productTimezone);

	return currentTime.isBefore(deadlineTime);
};
