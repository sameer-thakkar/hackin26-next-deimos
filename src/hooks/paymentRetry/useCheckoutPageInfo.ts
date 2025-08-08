import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { setCheckoutPageInfo } from 'Utils/bookingFlowUtils';

export const useCheckoutPageInfo = () => {
	const { id } = useBookingState();
	const dispatch = useDispatch();
	const state = useSelector(state => state);

	useEffect(() => {
		setCheckoutPageInfo(
			{
				dispatch,
				getState: () => state,
			},
			Number(id),
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
};
