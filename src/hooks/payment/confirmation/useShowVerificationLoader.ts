import { shouldShowVerificationLoader } from 'Utils/urlUtils';

export const useShowVerificationLoader = (): boolean => {
	if (typeof window === 'undefined') {
		return false;
	}

	let previousRoute = '';

	if (document.referrer) {
		try {
			const referrerUrl = new URL(document.referrer);

			if (referrerUrl.origin === window.location.origin) {
				previousRoute = referrerUrl.pathname;
			}
		} catch {
			const referrerMatch = document.referrer.match(/\/[^?#]*/);
			if (referrerMatch) {
				previousRoute = referrerMatch[0];
			}
		}
	}

	if (previousRoute) {
		return shouldShowVerificationLoader(previousRoute);
	}

	return false;
};
