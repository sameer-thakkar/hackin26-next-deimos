import type { FC } from 'react';
import React from 'react';
import type { BaseRouter } from 'next/dist/shared/lib/router/router';
import cookies from 'nookies';

import { useBookingReqProcessingStatus } from 'Hooks/bookingRequestStatus/useBookingReqProcessingStatus';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getBooking,
	getPricing,
	getProduct,
	getSupportedPaymentMethods,
} from 'Utils/stateUtils';

import BiLinkBanner from './biLinkBanner';

interface ConditionalBiLinkBannerProps {
	location: BaseRouter;
	setShowTimerPopUp: React.Dispatch<React.SetStateAction<boolean>>;
	showBiLinkBanner: boolean;
}

const ConditionalBiLinkBanner: FC<ConditionalBiLinkBannerProps> = ({
	location,
	setShowTimerPopUp,
	showBiLinkBanner,
}) => {
	const { id } = location?.query ?? {};

	const { booking, product, pricing, supportedPaymentMethods } =
		useAppSelector(state => ({
			booking: getBooking(state, id),
			product: getProduct(state, id) ?? {},
			pricing: getPricing(state, id),
			supportedPaymentMethods: getSupportedPaymentMethods(state),
		}));

	const Cookies = cookies.get();

	const { isBookingStatusPending, paymentError } =
		useBookingReqProcessingStatus({
			product,
			booking,
			pricing,
			cookies: Cookies,
			supportedPaymentMethods,
			location,
		});

	// Determine conditions for not showing the banner
	const shouldHideBanner =
		!showBiLinkBanner || isBookingStatusPending || paymentError;

	if (shouldHideBanner) return null;

	return (
		<BiLinkBanner
			setShowTimerPopUp={setShowTimerPopUp}
			location={location}
		/>
	);
};

export default ConditionalBiLinkBanner;
