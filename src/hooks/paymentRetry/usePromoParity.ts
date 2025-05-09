import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { fetchBreakup } from 'Thunks/breakup';
import { applyPromoCode, setPromoCode } from 'Actions/booking';

export const usePromoParity = (coupon: { code: string } | null) => {
	const dispatch = useDispatch();
	const { id, booking, pricing } = useBookingState();
	const promoObjectFromStore = booking?.promoObject;
	const shouldTriggerBreakup = useRef(true);

	useEffect(() => {
		if (coupon?.code) {
			dispatch(
				setPromoCode({
					id,
					promoCode: coupon.code,
				}),
			);

			dispatch(applyPromoCode({ id }));
		}
	}, []);

	useEffect(() => {
		if (
			shouldTriggerBreakup.current &&
			(!coupon?.code || promoObjectFromStore?.promoCode === coupon?.code)
		) {
			shouldTriggerBreakup.current = false;
			dispatch(
				fetchBreakup({
					id,
					booking,
					pricing,
				}),
			);
		}
	}, [promoObjectFromStore]);
};
