export const getIsApplied = booking => {
	if (!booking) return null;
	return booking?.promoObject?.isApplied;
};

export const getPromoCode = booking => {
	if (!booking) return null;
	return booking?.promoObject?.promoCode;
};

export const getAppliedPromoCode = booking => {
	if (!booking) return null;
	return booking?.promoObject?.appliedPromoCode;
};
