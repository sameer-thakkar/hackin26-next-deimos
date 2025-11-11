import { useSelector } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { getPeopleDisplayDescription } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { getAllPaxTypes } from 'Reducers/paxStore';

export const useItineraryInfo = ({
	id,
}: {
	id?: string;
} = {}) => {
	const { booking, breakup, pricing } = useBookingState({ id });
	const currencyMap = useSelector(state => getCurrenciesMap(state));
	const paxTypes = useSelector(getAllPaxTypes);

	const peopleDisplayDesc = getPeopleDisplayDescription({
		booking,
		pricing,
		paxTypes,
	});

	// Extract itinerary details from booking state
	const itineraryDetails = booking?.itineraryDetails;

	// Extract final price information
	const pricePayable = itineraryDetails?.pricePayable;

	const currencyCode = itineraryDetails?.pricePayableCurrencyCode;
	const currency = currencyMap?.[currencyCode];

	const pricePayableAsString = formatPrice(pricePayable, currency);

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
