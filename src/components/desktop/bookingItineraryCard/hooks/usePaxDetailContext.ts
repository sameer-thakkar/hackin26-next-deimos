import { getPricesWithSelection } from 'Utils/bookingFlowUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';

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
		}),
		getInventory,
		getPriceBreakupByPaxType,
	};
};
