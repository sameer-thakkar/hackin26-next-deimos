import { fromJS } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const fetchingBreakup = ({ id, promoCode }) => ({
	id: String(id),
	promoCode,
	type: ActionTypes.FETCHING_BREAKUP,
});
export const fetchedBreakup = ({
	id,
	couponCode,
	json,
	selectedVariantId,
}) => ({
	id: String(id),
	couponCode,
	breakup: fromJS(json),
	selectedVariantId,
	type: ActionTypes.FETCHED_BREAKUP,
});
