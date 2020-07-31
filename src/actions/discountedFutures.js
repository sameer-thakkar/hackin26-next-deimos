import { ActionTypes } from 'Actions/actions';

export const openDiscountedFuturesModal = ({ showCTA }) => ({
	type: ActionTypes.OPEN_DISCOUNTED_FUTURE_MODAL,
	showCTA,
});

export const closeDiscountedFuturesModal = () => ({
	type: ActionTypes.CLOSE_DISCOUNTED_FUTURE_MODAL,
});

export const setProductTypeAsDiscountedFuture = () => ({
	type: ActionTypes.DISCOUNTED_FUTURE_PRODUCT_TYPE,
});

export const setProductTypeAsSingleVariantDiscountedFuture = () => ({
	type: ActionTypes.DISCOUNTED_FUTURE_SINGLE_VARIANT_PRODUCT_TYPE,
});
