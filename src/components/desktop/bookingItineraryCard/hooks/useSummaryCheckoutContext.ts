import { useMemo } from 'react';

import { getPriceProfile, getTourSelectionState } from 'Utils/bookingUtils';
import {
	validateAllSelections,
	validateTourPaxSelections,
} from 'Utils/validationUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { PROFILE_TYPE } from 'Constants/constants';

import { useBookingState } from './useBookingState';

export const useSummaryCheckoutContext = ({
	isCombo,
	minNumberofPax,
	id,
}: {
	isCombo: boolean;
	minNumberofPax: number;
	id: string;
}) => {
	const intl = useIntlAdapter();
	const { lang, pricing, booking } = useBookingState({ id });

	const hasInvalidSelections = () => {
		return pricing?.tourIds.some((tourId: any) => {
			const selectionState = getTourSelectionState(booking, tourId);

			if (!selectionState) return true;

			const { tourSelectionMap, tourGroupSize } = selectionState;
			return !validateTourPaxSelections(tourSelectionMap, tourGroupSize);
		});
	};

	const isDeactivated = () => {
		if (isCombo) {
			return hasInvalidSelections();
		} else {
			const priceProfile = getPriceProfile(pricing, booking);
			const { groupSize } = booking;
			const profileType = priceProfile?.priceProfileType;

			if (profileType === PROFILE_TYPE.PER_GROUP) return groupSize <= 0;
		}
	};

	const hasValidSelections = () =>
		validateAllSelections({ booking, pricing });

	const maxPaxException = useMemo(() => {
		const priceProfile = getPriceProfile(pricing, booking);

		const { selectionMap } = booking;
		const profileType = priceProfile?.priceProfileType;
		const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
			(people, total) => (total as any) + (people as any),
			0,
		) as unknown as number;

		if (
			profileType === PROFILE_TYPE.PER_PERSON &&
			selectedPaxCount < Number(minNumberofPax) &&
			!isCombo
		)
			return intl.formatMessage('MIN_PAX_ERROR', minNumberofPax);

		return null;
	}, [pricing, booking, minNumberofPax, intl, isCombo]);

	return {
		pricing,
		booking,
		lang,
		isDeactivated,
		hasValidSelections,
		maxPaxException,
	};
};
