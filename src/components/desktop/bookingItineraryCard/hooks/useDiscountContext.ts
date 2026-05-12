import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isCouponTypeBOGO } from 'Utils/promoUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { useBookingState } from './useBookingState';
import { useBreakupContext } from './useBreakupContext';

export const useDiscountContext = ({
	id,
	showTourIdBasedBreakup,
}: {
	id: string;
	showTourIdBasedBreakup?: boolean;
}) => {
	const intl = useIntlAdapter();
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
		? intl.t('CP_BREAKUP_SECTION_TYPES.DISCOUNT')
		: intl.t('CMN_HEADOUT_DISCOUNT');

	const promoCodeLabel = isCouponTypeBOGO(booking)
		? intl.t('B1G1')
		: intl.t('DISCOUNT.PROMO');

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
