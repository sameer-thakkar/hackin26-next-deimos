import { getListingPriceFromPriceProfile } from 'Utils/pricingUtils';
import type { AdditionalProperty } from 'Utils/sharedAirportTransfer/types';

import type { TClassCardData } from './interface';

export function getTicketLabel({
	tier,
	isFullWidth,
	variantName,
	isAvailable,
	strings,
	tierProperty,
}: {
	tier: string;
	isFullWidth: boolean;
	variantName: string;
	isAvailable: boolean;
	strings: Record<string, any>;
	tierProperty: AdditionalProperty | undefined;
}): string {
	if ((!tier || isFullWidth) && isAvailable && tier !== 'PRIVATE_TRANSFER')
		return `${strings.SHARED_AIRPORT_TRANSFER.STANDARD_TICKET} ${
			variantName ? `: ${variantName}` : ''
		}`;

	const TIER_LABEL_MAP = {
		STANDARD: strings.SHARED_AIRPORT_TRANSFER.STANDARD_TICKET,
		BUSINESS_FIRST_CLASS_TICKET:
			strings.SHARED_AIRPORT_TRANSFER.BUSINESS_FIRST_CLASS_TICKET,
		DAY: strings.SHARED_AIRPORT_TRANSFER.DAY_TRANSFER,
		NIGHT: strings.SHARED_AIRPORT_TRANSFER.NIGHT_TRANSFER,
		FIRST_CLASS: strings.SHARED_AIRPORT_TRANSFER.FIRST_CLASS,
		SECOND_CLASS: strings.SHARED_AIRPORT_TRANSFER.SECOND_CLASS,
		PRIVATE_TRANSFER: strings.SHARED_AIRPORT_TRANSFER.PRIVATE_TRANSFER,
	};

	return (
		TIER_LABEL_MAP[tier as keyof typeof TIER_LABEL_MAP] ||
		tierProperty?.localisedContent?.value ||
		strings.SHARED_AIRPORT_TRANSFER.STANDARD_TICKET
	);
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
