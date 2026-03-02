import { strings } from 'src/constants/strings';

import { formatBookingCount } from '@headout/espeon/utils/booking';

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
	guestCount?: number,
): TProductBoosterResult => {
	if (!guestCount || guestCount < 100) {
		return { hasBooster: false, boosterLabel: '' };
	}

	const formattedCount = formatBookingCount(guestCount);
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
