import type { TLanguages } from '@headout/espeon/constants/localisation';
import { formatBookingCount } from '@headout/espeon/utils/booking';

import type { TIntlAdapter } from 'I18n/types';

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
 * @returns Presentation object with hasBooster, boosterLabel, and boosterVolume; or { hasBooster: false, boosterLabel: '' } when not eligible.
 */
export const getProductBoosterPresentation = (
	intl: TIntlAdapter,
	guestCount?: number,
	lang?: TLanguages,
): TProductBoosterResult => {
	if (!guestCount || guestCount < 100) {
		return { hasBooster: false, boosterLabel: '' };
	}

	const formattedCount = formatBookingCount(guestCount, lang);
	const label = intl.formatMessage(
		'PRODUCT_BOOSTERS.BOOKED_THIS',
		formattedCount,
	);

	return {
		hasBooster: true,
		boosterVolume: formattedCount,
		boosterLabel: label,
	};
};
