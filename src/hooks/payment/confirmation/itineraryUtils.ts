import type {
	TItineraryDetails,
	TItineraryStatus,
} from 'src/types/paymentVerification';

import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';

export const extractItineraryData = (itineraryDetails: TItineraryDetails) => ({
	paymentMethod: itineraryDetails?.paymentMethod as TPaymentMethod,
	paymentGatewayType:
		itineraryDetails?.paymentGatewayType as TPaymentGatewayType,
	itineraryStatus: itineraryDetails?.status as TItineraryStatus,
	productId: itineraryDetails?.bookings?.[0]?.tourGroupId?.toString(),
	pricePayableClientCurrencyAmount:
		itineraryDetails?.pricePayableClientCurrencyAmount,
});
