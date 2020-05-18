/* Node Dependencies */
import React from 'react';

/* Utilities */
import { redirectTo } from 'Utils/redirectUtils';

const PurchaseAndGiftCredits = props => {
	return null;
};

PurchaseAndGiftCredits.getInitialProps = async ({ res, req }) => {
	redirectTo(res, req.url.replace('buy-gift-credits', 'save'), 301);
};

export default PurchaseAndGiftCredits;
