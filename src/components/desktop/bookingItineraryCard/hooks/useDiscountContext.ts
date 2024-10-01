import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isCouponTypeBOGO } from 'Utils/promoUtils';

import { strings } from 'Constants/strings';

import { useBookingState } from './useBookingState';
import { useBreakupContext } from './useBreakupContext';

export const useDiscountContext = ({
	id,
	showTourIdBasedBreakup,
}: {
	id: string;
	showTourIdBasedBreakup?: boolean;
}) => {
	const { host, booking } = useBookingState({ id });
	const {
		promoCodeDiscount,
		discountAsString,
		inventoryDiscount,
		inventoryDiscountAsString,
		walletCreditsUsed,
		walletCreditsAsString,
		cartDiscount,
		cartDiscountAsString,
	} = useBreakupContext({ id, showTourIdBasedBreakup });

	const hasFeeDiscountSection = !!(
		Number(inventoryDiscount) > 0 ||
		Number(walletCreditsUsed) > 0 ||
		promoCodeDiscount
	);

	const discountLabel = isNonHeadoutWhitelabel({ host })
		? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
		: strings.CMN_HEADOUT_DISCOUNT;

	const promoCodeLabel = isCouponTypeBOGO(booking)
		? strings.B1G1
		: strings.DISCOUNT.PROMO;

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
		cartDiscount: Number(cartDiscount),
		cartDiscountAsString,
	};
};
