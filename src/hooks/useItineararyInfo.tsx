import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getPeopleDisplayDescription } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { getAllPaxTypes } from 'Reducers/paxStore';

export const useItineraryInfo = ({
	id,
}: {
	id?: string;
} = {}) => {
	const { booking, breakup, pricing } = useBookingState({ id });
	const currencyMap = useAppSelector(state => getCurrenciesMap(state));
	const paxTypes = useAppSelector(getAllPaxTypes);

	const peopleDisplayDesc = getPeopleDisplayDescription({
		booking,
		pricing,
		paxTypes,
	});

	// Extract itinerary details from booking state
	const itineraryDetails = booking?.itineraryDetails;

	// Extract final price information
	const pricePayable = itineraryDetails?.bnpl?.amount?.value;

	const currencyCode = itineraryDetails?.bnpl?.amount?.currencyCode;
	const currency = currencyCode ? currencyMap?.[currencyCode] : null;

	const pricePayableAsString =
		pricePayable && currency ? formatPrice(pricePayable, currency) : '';

	return {
		booking,
		breakup,
		pricing,
		currencyMap,
		paxTypes,
		peopleDisplayDesc,
		itineraryDetails,
		pricePayable,
		pricePayableAsString,
		currency,
	};
};
