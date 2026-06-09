import { useAppSelector } from 'Hooks/useAppSelector';
import { getPricesWithSelection } from 'Utils/bookingFlowUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { useBookingCardCheckoutContext } from './useBookingCardCheckoutContext';

export const usePaxDetailContext = ({
	seatNumbers,
	id,
}: {
	seatNumbers?: string[];
	id: string;
}) => {
	const bookingDetails = useBookingCardCheckoutContext({ seatNumbers, id });
	const { selectedDate, selectedTime, selectedTourId } =
		bookingDetails.booking;
	const paxTypes = useAppSelector(getAllPaxTypes);

	const getPriceBreakupByPaxType = () =>
		getBookingPriceBreakupByPaxType(bookingDetails.breakup, selectedTourId);

	const getInventory = () =>
		getAvailableInventory(
			{
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
			},
			bookingDetails.pricing,
		);

	return {
		...bookingDetails,
		pricesWithSelections: getPricesWithSelection({
			booking: bookingDetails.booking,
			pricing: bookingDetails.pricing,
			flowType: bookingDetails.product?.flowType,
			paxTypes,
		}),
		getInventory,
		getPriceBreakupByPaxType,
		paxTypes,
	};
};
