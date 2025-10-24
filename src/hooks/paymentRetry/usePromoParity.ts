import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { isSeatmap } from 'Utils/bookingFlowUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { applyPromoCode, setPromoCode } from 'Actions/booking';

export const usePromoParity = (
	coupon: { code: string } | null,
	fetchBreakupWithInsurance?: boolean,
) => {
	const dispatch = useDispatch();
	const { id, booking, pricing } = useBookingState();
	const promoObjectFromStore = booking?.promoObject;
	const shouldTriggerBreakup = useRef(true);
	const isSeatmapProduct = isSeatmap(pricing);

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
			if (isSeatmapProduct) {
				dispatch(
					fetchSeatmapBreakup({
						id: Number(id),
						booking,
						pricing,
						fetchBreakupWithInsurance,
					}),
				);
			} else {
				dispatch(
					fetchBreakup({
						id,
						booking,
						pricing,
						flexiCancellationOptInOverride:
							fetchBreakupWithInsurance,
					}),
				);
			}
		}
	}, [promoObjectFromStore]);
};
