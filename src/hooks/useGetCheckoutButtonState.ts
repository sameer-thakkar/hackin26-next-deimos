import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import cookies from 'nookies';

import { useBookingReqProcessingStatus } from 'Hooks/bookingRequestStatus/useBookingReqProcessingStatus';
import {
	getBooking,
	getPricing,
	getProduct,
	getSupportedPaymentMethods,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

export const useGetButtonState = () => {
	const router = useRouter();
	const { query, pathname, asPath } = router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	const { id } = location.query;
	const { booking, product, pricing, supportedPaymentMethods } = useSelector(
		(state: any) => ({
			booking: getBooking(state, id),
			product: getProduct(state, id),
			pricing: getPricing(state, id),
			supportedPaymentMethods: getSupportedPaymentMethods(state),
		}),
	);

	const Cookies = cookies.get();

	const { isBookingStatusPending } = useBookingReqProcessingStatus({
		product,
		booking,
		pricing,
		cookies: Cookies,
		supportedPaymentMethods,
		location,
	});

	return {
		isButtonDisabled:
			!booking || !product || !pricing || !supportedPaymentMethods,
		isButtonLoading: isBookingStatusPending,
	};
};
