import { useCallback, useEffect, useRef } from 'react';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { isSeatmap } from 'Utils/bookingFlowUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';

export const useFetchAndUpdateBreakupStore = ({
	skipFetchBreakup = false,
}: {
	skipFetchBreakup?: boolean;
} = {}) => {
	const dispatch = useAppDispatch();

	const { id: productId, booking, pricing } = useBookingState();

	const isSeatmapProduct = isSeatmap(pricing);

	const bookingRef = useRef(booking);
	const pricingRef = useRef(pricing);
	const productIdRef = useRef(productId);

	useEffect(() => {
		bookingRef.current = booking;
		pricingRef.current = pricing;
		productIdRef.current = productId;
	}, [booking, pricing, productId]);

	const onFetchBreakup = useCallback(() => {
		dispatch(
			isSeatmapProduct
				? fetchSeatmapBreakup({
						id: Number(productIdRef.current),
						booking: bookingRef.current,
						pricing: pricingRef.current,
				  })
				: fetchBreakup({
						id: productIdRef.current,
						booking: bookingRef.current,
						pricing: pricingRef.current,
				  }),
		);
	}, [dispatch, isSeatmapProduct]);

	const fetchAndUpdateBreakupStore = useCallback(async () => {
		if (skipFetchBreakup) {
			return;
		}

		try {
			onFetchBreakup();
		} catch (error) {
			sendCoralogixLog({
				title: 'fetchAndUpdateBreakupStore-error',
				severity: 'INFO',
				metaData: {
					error,
				},
			});
		}
	}, [onFetchBreakup, skipFetchBreakup]);

	return {
		fetchAndUpdateBreakupStore,
	};
};
