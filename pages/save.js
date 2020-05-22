/* Node Dependencies */
import React from 'react';

/* Utilities */
import { redirectTo } from 'Utils/redirectUtils';

const PurchaseAndGiftCredits = () => {
	return null;
};

PurchaseAndGiftCredits.getInitialProps = async ({ res, req }) => {
	redirectTo(res, req.url.replace('save', 'buy-gift-credits'), 301);
};

export default PurchaseAndGiftCredits;
