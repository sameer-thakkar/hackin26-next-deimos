import { getListingPriceFromPriceProfile } from 'Utils/pricingUtils';

import { TClassCardData } from './interface';

export function getTicketLabel({
	tier,
	isFullWidth,
	variantName,
	isAvailable,
	strings,
}: {
	tier: string;
	isFullWidth: boolean;
	variantName: string;
	isAvailable: boolean;
	strings: Record<string, any>;
}): string {
	if ((!tier || isFullWidth) && isAvailable)
		return `${strings.SHARED_AIRPORT_TRANSFER.STANDARD_TICKET} ${
			variantName ? `: ${variantName}` : ''
		}`;

	if (tier === 'STANDARD')
		return strings.SHARED_AIRPORT_TRANSFER.STANDARD_TICKET;

	return strings.SHARED_AIRPORT_TRANSFER.BUSINESS_FIRST_CLASS_TICKET;
}

export const priceOf = (inventory: Record<string, any>) => {
	if (!inventory?.priceProfile) return Number.MAX_SAFE_INTEGER;
	return getListingPriceFromPriceProfile(inventory?.priceProfile);
};

export const sortTiers = (a: TClassCardData, b: TClassCardData) => {
	if (a.inventory && b.inventory) {
		return (
			getListingPriceFromPriceProfile(a.inventory.priceProfile) -
			getListingPriceFromPriceProfile(b.inventory.priceProfile)
		);
	}

	return 0;
};
