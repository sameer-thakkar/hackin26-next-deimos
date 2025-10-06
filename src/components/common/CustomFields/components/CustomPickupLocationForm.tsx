import { memo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import CustomPickupLocationField from 'Components/common/pickupFieldCheckout/customPickupField';

import PlatformUtils from 'Utils/platformUtils';

import { setTourUserDetails, setUserDetails } from 'Actions/booking';

export const CustomPickupLocationForm = memo<{
	booking: any;
	pricing: any;
}>(({ booking, pricing }) => {
	const bookings = useSelector((state: any) => state.bookings);

	const dispatch = useDispatch();

	const onSetUserDetails = useCallback(
		(bookingId: number, userDetails: Array<any[]>) => {
			dispatch(setUserDetails(bookingId, userDetails));
		},
		[dispatch],
	);

	const isDesktop = PlatformUtils.isDesktop();

	const onSetTourUserDetails = useCallback(
		(bookingId: number, tourId: number, userDetails: Array<any[]>) => {
			dispatch(setTourUserDetails(bookingId, tourId, userDetails));
		},
		[dispatch],
	);

	return (
		<CustomPickupLocationField
			bookings={bookings}
			booking={booking}
			pricing={pricing}
			onSetUserDetails={onSetUserDetails}
			onSetTourUserDetails={onSetTourUserDetails}
			forceValidate={false}
			isCombo={false}
			isMobile={!isDesktop}
		/>
	);
});

CustomPickupLocationForm.displayName = 'CustomPickupLocationForm';
