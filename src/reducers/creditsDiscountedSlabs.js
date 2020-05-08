import { Map } from 'immutable';
import { fromJS } from 'immutable';
import { ActionTypes } from 'Actions/actions';

const initialState = new Map({
	slabs: null,
	denominations: null,
	isFetching: null,
});

export const getGroupedCreditsDiscount = json => {
	const groupedByProductTag = fromJS(json).groupBy(x => x.get('type'));
	return groupedByProductTag.map(item =>
		item.groupBy(x => x.get('currencyCode')),
	);
};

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
			return state
				.set('isFetching', false)
				.set('slabs', groupedCreditsDiscountSlabs)
				.set('denominations', groupedCreditsDiscountDenomination);
		}
		default:
			return state;
	}
};
