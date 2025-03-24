import { parseCookies, setCookie } from 'nookies';

import PlatformUtils from 'Utils/platformUtils';

import { dropsExitIntentAvailabilityClickedKey } from './constants';

/**
 * This is to track if the CTA is clicked in the session
 * This is to avoid showing exit intent to non UAE users if they have shown intent already
 */
export const storeUserShownIntent = () => {
	if (!PlatformUtils.canUseDOM()) return;

	try {
		// Check if cookie exists
		const cookies = parseCookies();
		const cookieExists = cookies[dropsExitIntentAvailabilityClickedKey];

		if (!cookieExists) {
			setCookie(null, dropsExitIntentAvailabilityClickedKey, 'true', {
				path: '/',
			});
		}
	} catch (error) {
		// Silent fail if cookie operations fail
	}
};

/**
 * Checks if the current page is eligible for Drops banner based on its URL
 * @param cityCode - The unique identifier of the page
 * @returns boolean - Whether the page is eligible for Drops banner
 */
export const checkDropsBannerEligibility = (cityCode: string): boolean => {
	if (!cityCode) return false;
	return cityCode === 'DUBAI' && PlatformUtils.isDesktop();
};

/**
 * Checks if the user is eligible for the global exit intent
 * @param uid - The unique identifier of the page
 * @param countryCode - The country code of the user
 * @returns boolean - Whether the user is eligible for the global exit intent
 */
export const checkIsEligibleForExitIntent = (
	cityCode: string,
	countryCode: string,
) => {
	let hasShownIntent = false;

	if (PlatformUtils.canUseDOM()) {
		try {
			const cookies = parseCookies();
			hasShownIntent = !!cookies[dropsExitIntentAvailabilityClickedKey];
		} catch (error) {
			// Silent fail if cookie operations fail
		}
	}

	const isUAEUser = countryCode === 'AE';

	// Non-UAE users who have shown intent are not eligible
	if (hasShownIntent && !isUAEUser) {
		return false;
	}

	// User must be on an eligible page
	return checkDropsBannerEligibility(cityCode);
};
