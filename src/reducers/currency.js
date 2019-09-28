import { Map } from 'immutable';
import { ActionTypes } from '../actions/actions';
import { DATA_SOURCE_TYPE } from '../constants/constants';
import Currency from '../models/currency.ts';

export const currencies = (
	state = new Map({
		currentCurrencyCode: null,
		locationCurrencyCode: null,
		isFetching: false,
	}),
	action,
) => {
	switch (action.type) {
		case ActionTypes.CHANGE_CURRENCY: {
			return state.set('currentCurrencyCode', action.currency);
		}
		case ActionTypes.CHANGE_LOCATION_CURRENCY: {
			return state.set('locationCurrencyCode', action.currency);
		}
		case ActionTypes.REQUEST_CURRENCIES: {
			return state.set('isFetching', true);
		}
		case ActionTypes.RECEIVE_CURRENCIES: {
			const { currenciesList, dataSource } = action;
			const currenciesMap = currenciesList
				? currenciesList.reduce(
						(result, item) =>
							result.set(item.code, new Currency(item)),
						Map(),
				  ) // eslint-disable-line
				: new Map({});
			return state
				.set('isFetching', !(dataSource === DATA_SOURCE_TYPE.API))
				.set('currenciesMap', currenciesMap);
		}
		default:
			return state;
	}
};
