import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import cookies from 'nookies';

import { StickyBanner } from '@headout/espeon/components/common/StickyBanner';

import {
	isStickyBannerAllowedPage,
	isValidCampaign,
} from 'Components/mobile/campaign/utils';

import { useBookingReqProcessingStatus } from 'Hooks/bookingRequestStatus/useBookingReqProcessingStatus';
import { isServer } from 'Utils/envUtils';
import { read } from 'Utils/localStorageUtils';
import {
	getBooking,
	getCampaignDetails,
	getCurrentCityCode,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	getSupportedPaymentMethods,
	getUser,
} from 'Utils/stateUtils';

import { setShowCampaignAppliedModal } from 'Actions/campaign';

import { strings } from 'Constants/strings';

export const CampaignStickyBanner: React.FC = () => {
	const dispatch = useDispatch();
	const languageCode = useSelector(getCurrentLanguageCode);
	const cityCode = useSelector(getCurrentCityCode);
	const router = useRouter();
	const { discountInfo, autoApplied } = useSelector(getCampaignDetails);
	const user = useSelector(getUser);
	const { id } = router.query;

	// These are necessary to determine the booking status and payment conditions
	const { booking, product, pricing, supportedPaymentMethods } = useSelector(
		(state: any) => ({
			booking: getBooking(state, id),
			product: getProduct(state, id) ?? {},
			pricing: getPricing(state, id),
			supportedPaymentMethods: getSupportedPaymentMethods(state),
		}),
	);

	// Get cookies for handling booking request status
	const Cookies = cookies.get();

	// This hook determines if a booking is in a pending state or has a payment error
	// It checks booking status, payment redirect types, and payment method conditions
	const { isBookingStatusPending, paymentError } =
		useBookingReqProcessingStatus({
			product,
			booking,
			pricing,
			cookies: Cookies,
			supportedPaymentMethods,
			location: router,
		});

	const canCurrentPageShowSticky = isStickyBannerAllowedPage(router);

	const isUrgencyBannerAvailable = !isServer() && !!read('@UrgencyBanner');

	// Determine if the campaign banner should be hidden based on various conditions:
	// - The urgency banner is available
	// - The current page does not allow the banner to be shown
	// - No discount information available
	// - Not a valid campaign
	// - No logged-in user
	// - Booking is in a pending state (e.g., processing payment)
	// - There was a payment error
	const shouldHideBanner =
		isUrgencyBannerAvailable ||
		!canCurrentPageShowSticky ||
		!discountInfo ||
		!isValidCampaign(cityCode, languageCode) ||
		!user ||
		isBookingStatusPending ||
		paymentError;

	if (shouldHideBanner) return null;

	return (
		<StickyBanner
			text={`${strings.CAMPAIGN.ENJOY} ${strings.formatString(
				strings.CAMPAIGN.OFF_PERCENT,
				discountInfo.discountValue,
			)} ${autoApplied && strings.CAMPAIGN.AUTO_APPLIED}`}
			variant='success'
			onClick={() => {
				dispatch(setShowCampaignAppliedModal(true));
			}}
		/>
	);
};
