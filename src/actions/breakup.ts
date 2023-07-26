import { ActionTypes } from 'Actions/actions';

export const fetchingBreakup = ({ id, promoCode, timestamp }: any) => ({
	id: String(id),
	promoCode,
	timestamp,
	type: ActionTypes.FETCHING_BREAKUP,
});

export const fetchedBreakup = ({
	id,
	couponCode,
	json,
	selectedVariantId,
	timestamp,
}: any) => ({
	id: String(id),
	couponCode,
	breakup: json,
	selectedVariantId,
	type: ActionTypes.FETCHED_BREAKUP,
	timestamp,
});

export const setPromoCodeError = ({ err, id, variantId }: any) => ({
	type: ActionTypes.SET_PROMO_CODE_ERROR,
	payload: {
		variantBreakup: {
			couponError: err,
		},
		id,
		variantId,
	},
});
