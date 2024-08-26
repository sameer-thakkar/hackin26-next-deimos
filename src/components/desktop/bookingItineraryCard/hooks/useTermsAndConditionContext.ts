import { useBookingState } from './useBookingState';

export const useTermsAndConditionContext = ({ id }: { id: string }) => {
	const { domain, userCountryCode } = useBookingState({ id });

	return {
		showUserSubscriptionCheckbox: domain?.userSubscriptionBox?.show,
		showTermsSection: domain?.termsOfUsage?.show,
		domainLabel: domain?.domainLabel,
		userCountryCode,
	};
};
