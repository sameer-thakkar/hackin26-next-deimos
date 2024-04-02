import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { isComboVariant } from 'Utils/bookingFlowUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';

import { fetchAndSetCustomFieldsToPricingStore } from 'Thunks/pricing';
import { setBookingUserFields } from 'Actions/booking';

export const useSetUserCustomField = ({ id }: { id: string }) => {
	const state = useSelector(state => state);
	const {
		selectedTourId,
		userFields: bookingObjectUserFields,
		selectedTime,
		selectedVariantId,
		selectedDate,
	} = getBooking(state, id) ?? {};
	const dispatch = useDispatch();
	const pricing = getPricing(state, id);
	const isCombo = isComboVariant(pricing, selectedVariantId);

	useEffect(() => {
		const shouldFetchCustomFields = !pricing?.userFields;

		if (shouldFetchCustomFields) {
			fetchAndSetCustomFieldsToPricingStore({
				id,
				state,
				dispatch,
			});
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps -- OnlyOnMount
	}, []);

	useEffect(() => {
		if (
			!isCombo &&
			selectedDate &&
			selectedTime &&
			selectedVariantId &&
			selectedTourId &&
			pricing?.userFields &&
			!bookingObjectUserFields
		) {
			dispatch(
				setBookingUserFields({
					pricing,
					id,
					tourId: selectedTourId,
					time: selectedTime,
				}),
			);
		}
	}, [
		bookingObjectUserFields,
		dispatch,
		id,
		isCombo,
		pricing,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
	]);
};
