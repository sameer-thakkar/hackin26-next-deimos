import { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';

import { loadRiskifiedBeacon } from 'Components/common/paymentFields/loadRiskifiedBeacon';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

/**
 * Common hook to load Riskified beacon on payment-related pages
 * Automatically detects checkout and retry-payment pages
 * @param sessionId - The unique session identifier (max 100 characters)
 * @param onLoad - Optional callback function to execute when script loads successfully
 * @param onError - Optional callback function to execute when script fails to load
 * @returns Object containing loading state and cleanup function
 */
export const useRiskifiedBeacon = ({
	sessionId,
	onLoad,
	onError,
}: {
	sessionId?: string;
	onLoad?: () => void;
	onError?: (error?: string | Event) => void;
} = {}) => {
	const router = useRouter();
	const { booking } = useBookingState();
	const cleanupRef = useRef<(() => void) | null>(null);

	// Get sessionId from booking if not provided
	const effectiveSessionId =
		sessionId || booking?.fingerprintVisitorDetails?.requestId || '';

	// Check if current page is a payment-related page
	const isPaymentPage =
		router.pathname?.includes('/checkout') ||
		router.pathname?.includes('/retry-payment') ||
		(typeof window !== 'undefined' &&
			(window.location.pathname?.includes('/checkout') ||
				window.location.pathname?.includes('/retry-payment')));

	// Determine if beacon should be loaded
	const shouldLoadBeacon = isPaymentPage && effectiveSessionId;

	const onSdkLoadFail = (error?: string | Event) => {
		trackEvent({
			eventName: 'SDK Load Failure',
			[ANALYTICS_PROPERTIES.SDK_NAME]: 'Riskified Beacon',
			[ANALYTICS_PROPERTIES.ERROR_MESSAGE]: error,
		});
	};

	// Reusable cleanup function
	const performCleanup = () => {
		if (cleanupRef.current) {
			cleanupRef.current();
			cleanupRef.current = null;
		}
	};

	useEffect(() => {
		// Clean up previous script if exists
		performCleanup();

		// Load beacon if conditions are met
		if (shouldLoadBeacon) {
			cleanupRef.current = loadRiskifiedBeacon({
				sessionId: effectiveSessionId,
				onLoad,
				onError: onError || onSdkLoadFail,
			});
		}

		// Cleanup on unmount or dependency change
		return performCleanup;
	}, [shouldLoadBeacon, effectiveSessionId, onLoad, onError]);

	return {
		cleanup: performCleanup,
	};
};
