export const getIsApplied = booking => {
	if (!booking) return null;
	return booking.getIn(['promoObject', 'isApplied']);
};

export const getPromoCode = booking => {
	if (!booking) return null;
	return booking.getIn(['promoObject', 'promoCode']);
};

export const getAppliedPromoCode = booking => {
	if (!booking) return null;
	return booking.getIn(['promoObject', 'appliedPromoCode']);
};
