import { parseCookies, setCookie } from 'nookies';

import PlatformUtils from 'Utils/platformUtils';

import { VARIANTS } from 'Constants/experiments';

import {
	dropsEligibleCountries,
	dropsExitIntentAvailabilityClickedKey,
	eligibleCitiesForDrops,
} from './constants';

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

export const shouldShowDrops = (
	cityCode: string,
	mWebDropsVariant: string | null,
) => {
	return (
		checkDropsEligibility(cityCode) &&
		mWebDropsVariant === VARIANTS.SHOW_DROPS
	);
};

/**
 * Checks if the current page is eligible for Drops banner based on its URL
 * @param cityCode - The unique identifier of the page
 * @returns boolean - Whether the page is eligible for Drops banner
 */
export const checkDropsEligibility = (cityCode: string): boolean => {
	if (!cityCode) return false;
	return eligibleCitiesForDrops.includes(cityCode);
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

	const isDropsCountry = dropsEligibleCountries.includes(countryCode);

	// Non-drops country users who have shown intent are not eligible
	if (hasShownIntent && !isDropsCountry) {
		return false;
	}
	return checkDropsEligibility(cityCode);
};

/**
 * Sets experience names in the Rive animation based on city code and platform
 * @param rive - The Rive instance
 * @param cityCode - The city code to get experience names for
 * @param strings - The strings object containing experience names
 * @param isMobile - Whether the platform is mobile
 */
export const setRiveExperienceNames = (
	rive: any,
	cityCode: string | null,
	strings: any,
	isMobile?: boolean,
) => {
	if (!rive || !cityCode) return;

	const experienceNames =
		strings.DROPS.RIVE?.[cityCode as keyof typeof strings.DROPS.RIVE]?.[
			isMobile ? 'MWEB_ExperienceName' : 'DWEB_ExperienceName'
		];
	const cityName = cityCode.toLowerCase();
	const prefix = isMobile ? `mweb_${cityName}` : `dweb_${cityName}`;

	if (experienceNames) {
		[...experienceNames, ...experienceNames].forEach(
			(name: string, index: number) => {
				rive.setTextRunValue(`${prefix}_exp_${index + 1}`, name);
			},
		);
	}
};
