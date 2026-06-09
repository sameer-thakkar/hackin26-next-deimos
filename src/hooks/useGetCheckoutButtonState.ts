import { useRouter } from 'next/router';
import cookies from 'nookies';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useBookingReqProcessingStatus } from 'Hooks/bookingRequestStatus/useBookingReqProcessingStatus';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getSupportedPaymentMethods } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

export const useGetButtonState = () => {
	const router = useRouter();
	const { query, pathname, asPath } = router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	const { pricing, product, booking } = useBookingState();
	const { supportedPaymentMethods } = useAppSelector(state => ({
		supportedPaymentMethods: getSupportedPaymentMethods(state),
	}));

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
			!booking ||
			!product ||
			!pricing ||
			(pathname.includes('/checkout') && !supportedPaymentMethods),
		isButtonLoading: isBookingStatusPending,
	};
};
