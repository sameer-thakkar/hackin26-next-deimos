import { ActionTypes } from 'Actions/actions';
import groupBy from 'lodash.groupby';

const initialState = {
	slabs: null,
	denominations: null,
	isFetching: null,
	supportedCurrencyCodes: null,
	redirecting: false,
};

export const getGroupedCreditsDiscount = json =>
	groupBy(json , 'currencyCode');

const getSupportedCurrencyCode = json => Object.keys(json);

export const creditsDiscountedSlabs = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_CREDITS_SLAB: {
			return {
			    ...state,
			    'isFetching': true
			};
		}
		case ActionTypes.RECEIVE_CREDITS_SLAB: {
			const { creditsDiscountedJson } = action;
			const { slabs, denominations } = creditsDiscountedJson;
			const groupedCreditsDiscountSlabs = getGroupedCreditsDiscount(
				slabs,
			);
			const groupedCreditsDiscountDenomination = getGroupedCreditsDiscount(
				denominations,
			);
			const supportedCurrencyCodes = getSupportedCurrencyCode(
				groupedCreditsDiscountSlabs,
			);
			return {
			    ...state,
			    'isFetching': false,
				slabs: groupedCreditsDiscountSlabs,
				denominations: groupedCreditsDiscountDenomination,
				supportedCurrencyCodes:supportedCurrencyCodes,
			}
		}
		case ActionTypes.REQUEST_CREDITS_REDIRECTION: {
			return {
			    ...state,
			    'redirecting': true
			};
		}
		case ActionTypes.RECEIVE_CREDITS_REDIRECTION: {
			return {
			    ...state,
			    'redirecting': false
			};
		}
		default:
			return state;
	}
};
