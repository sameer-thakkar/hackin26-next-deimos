import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isCouponTypeBOGO } from 'Utils/promoUtils';

import { strings } from 'Constants/strings';

import { useBookingContext } from './BookingStateContext';
import { useBreakupContext } from './useBreakupContext';

export const useDiscountContext = () => {
	const { host, booking } = useBookingContext();
	const {
		promoCodeDiscount,
		discountAsString,
		inventoryDiscount,
		inventoryDiscountAsString,
		walletCreditsUsed,
		walletCreditsAsString,
		membershipDiscount,
		membershipDiscountAsString,
	} = useBreakupContext();

	const hasFeeDiscountSection = !!(
		Number(inventoryDiscount) > 0 ||
		Number(walletCreditsUsed) > 0 ||
		Number(membershipDiscount) > 0 ||
		promoCodeDiscount
	);

	const discountLabel = isNonHeadoutWhitelabel({ host })
		? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
		: strings.CMN_HEADOUT_DISCOUNT;

	const promoCodeLabel = isCouponTypeBOGO(booking)
		? strings.B1G1
		: strings.CMN_PROMO_CODE;

	const membershipDiscountLabel =
		strings?.CP_BREAKUP_SECTION_TYPES?.HEADOUT_PRO_DISCOUNT ??
		'Headout Pro Discount';

	return {
		hasFeeDiscountSection,
		inventoryDiscount: Number(inventoryDiscount),
		discountLabel,
		inventoryDiscountAsString,
		walletCreditsUsed: Number(walletCreditsUsed),
		walletCreditsAsString,
		promoCodeDiscount,
		promoCodeLabel,
		discountAsString,
		membershipDiscount: Number(membershipDiscount),
		membershipDiscountAsString,
		membershipDiscountLabel,
	};
};
