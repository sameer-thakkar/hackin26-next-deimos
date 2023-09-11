import { useBookingContext } from './BookingStateContext';

export const useTermsAndConditionContext = () => {
	const { domain, userCountryCode } = useBookingContext();

	return {
		showUserSubscriptionCheckbox: domain?.userSubscriptionBox?.show,
		showTermsSection: domain?.termsOfUsage?.show,
		domainLabel: domain?.domainLabel,
		userCountryCode,
	};
};
