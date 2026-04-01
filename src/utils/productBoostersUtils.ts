import type { TLanguages } from '@headout/espeon/constants/localisation';
import { formatBookingCount } from '@headout/espeon/utils/booking';

import { strings } from 'Constants/strings';

type TProductBoosterResult = {
	hasBooster: boolean;
	boosterLabel: string;
	boosterVolume?: string;
};

/**
 * Generates the product booster presentation based on booking count.
 *
 * If there are no guests, the booster is not shown. Otherwise returns an object
 * with the booster label and volume for display.
 *
 * @param guestCount - The number of bookings/guests for this product.
 * @param lang - BCP 47 language code for locale-aware compact count formatting (passed through to `formatBookingCount`).
 * @returns Presentation object with hasBooster, boosterLabel, and boosterVolume; or { hasBooster: false, boosterLabel: '' } when not eligible.
 */
export const getProductBoosterPresentation = (
	guestCount?: number,
	lang?: TLanguages,
): TProductBoosterResult => {
	if (!guestCount || guestCount < 100) {
		return { hasBooster: false, boosterLabel: '' };
	}

	const formattedCount = formatBookingCount(guestCount, lang);
	const label = strings.formatString(
		strings.PRODUCT_BOOSTERS.BOOKED_THIS,
		formattedCount,
	);

	return {
		hasBooster: true,
		boosterVolume: formattedCount,
		boosterLabel: label,
	};
};
