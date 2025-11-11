import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { isComboVariant } from 'Utils/bookingFlowUtils';

import { setAllBookingUserFields } from 'Actions/booking';

export const useUserFieldsParity = (
	bookings: Array<{
		bookingUserFields: Record<string, any>[];
		tourId: string;
	}>,
) => {
	const { id, pricing, selectedVariantId } = useBookingState();
	const isCombo = isComboVariant(pricing, selectedVariantId);
	const dispatch = useDispatch();

	useEffect(() => {
		if (bookings) {
			if (!isCombo) {
				dispatch(
					setAllBookingUserFields(id, bookings[0].bookingUserFields),
				);
			} else {
				bookings.forEach(booking =>
					dispatch(
						setAllBookingUserFields(
							id,
							booking.bookingUserFields,
							booking.tourId,
						),
					),
				);
			}
		}
	}, []);
};
