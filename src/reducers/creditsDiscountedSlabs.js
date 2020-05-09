import { Map } from 'immutable';
import { fromJS } from 'immutable';
import { ActionTypes } from 'Actions/actions';

const initialState = new Map({
	slabs: null,
	denominations: null,
	isFetching: null,
	supportedCurrencyCodes: null,
	redirection: false,
});

export const getGroupedCreditsDiscount = json =>
	fromJS(json).groupBy(x => x.get('currencyCode'));

const getSupportedCurrencyCode = json => Object.keys(json.toJS());

export const creditsDiscountedSlabs = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_CREDITS_SLAB: {
			return state.set('isFetching', true);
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
			return state
				.set('isFetching', false)
				.set('slabs', groupedCreditsDiscountSlabs)
				.set('denominations', groupedCreditsDiscountDenomination)
				.set('supportedCurrencyCodes', supportedCurrencyCodes);
		}
		case ActionTypes.REQUEST_CREDITS_REDIRECTION: {
			return state.set('redirection', true);
		}
		case ActionTypes.RECEIVE_CREDITS_REDIRECTION: {
			return state.set('redirection', false);
		}
		default:
			return state;
	}
};
