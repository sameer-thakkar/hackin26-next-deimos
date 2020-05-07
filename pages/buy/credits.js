/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import PurchaseAndGiftCreditsDesktop from 'Containers/desktop/purchaseAndGiftCredits';
import PurchaseAndGiftCreditsMobile from 'Containers/mobile/purchaseAndGiftCredits';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';

const PurchaseAndGiftCredits = () => {
	return PlatformUtils.isDesktop() ? (
		<PurchaseAndGiftCreditsDesktop />
	) : (
		<PurchaseAndGiftCreditsMobile />
	);
};

export default PurchaseAndGiftCredits;
