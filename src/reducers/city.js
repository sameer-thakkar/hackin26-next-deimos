import { fromJS, List, Map, OrderedMap } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import Currency from 'Models/currency';
import { CityByCode, CityStore, CountryByCode } from 'Models/store/city';
import { cityActions } from 'Actions/city';
import { referralActions } from 'Actions/referral';
import City from 'Models/city';

const initialStateReducer = new CityStore({
	cityByCode: fromJS({}),
	countryByCode: fromJS({}),
	currencyByCode: fromJS({}),
	status: fromJS({}),
});

export const cityReducer = (state = initialStateReducer, action) => {
	switch (action.type) {
		case cityActions.REQUEST_CITIES_V2: {
			return state.setIn(['status', 'isFetching'], true);
		}
		case cityActions.RECEIVE_CITIES_V2: {
			const { json: cities } = action;
			const currencyByCode = cities.reduce((acc, c) => {
				const { code, ...otherProps } = c.country.currency;
				const res = new Currency({
					code,
					...otherProps,
				});
				return acc.set(code, res);
			}, new OrderedMap({}));

			const countryByCode = cities.reduce((acc, c) => {
				const { code, displayName, currency } = c.country;
				const res = new CountryByCode({
					displayName,
					currencyCode: currency.code,
				});
				return acc.set(code, res);
			}, new OrderedMap({}));

			const cityByCode = cities.reduce((acc, c) => {
				const { cityCode, country, ...otherProps } = c;
				const res = new CityByCode({
					...otherProps,
					cityCode,
					countryCode: country.code,
				});
				return acc.set(cityCode, res);
			}, new OrderedMap({}));

			return state
				.setIn(['status', 'isFetching'], false)
				.mergeIn(['currencyByCode'], currencyByCode)
				.mergeIn(['countryByCode'], countryByCode)
				.mergeIn(['cityByCode'], cityByCode);
		}
		case referralActions.RECEIVE_REFERRAL_INFORMATION: {
			const { currency, currentUserCurrency } = action;
			const currencyByCode = new Map().set(
				String(currency.code),
				new Currency(currency),
			);
			if (currentUserCurrency) {
				const currentUserCurrencyByCode = new Map().set(
					String(currentUserCurrency.code),
					new Currency(currentUserCurrency),
				);
				state.mergeIn(['currencyByCode'], currentUserCurrencyByCode);
			}
			return state.mergeIn(['currencyByCode'], currencyByCode);
		}
		default:
			return state;
	}
};

const initialState = new Map({
	currentCityCode: null,
	citiesMap: new OrderedMap(),
	cityCodes: new List(),
	closeByCityCodes: new List(),
	nearByCityCodes: new List(),
	isFetching: false,
	isFetchingNearBy: false,
});

export const city = (state = initialState, action) => {
	switch (action.type) {
		case cityActions.CHANGE_CITY: {
			return state.set('currentCityCode', action.cityCode);
		}
		case cityActions.REQUEST_CITIES: {
			return state.set('isFetching', true);
		}
		case ActionTypes.REQUEST_NEARBY_CITIES_FROM_LAT_LONG: {
			return state.set('isFetchingNearBy', true);
		}
		case cityActions.RECEIVE_CITIES: {
			const { json, receivedAt } = action;
			const cityCodes = new List(json.map(c => c.cityCode));
			const discoverableCityCodes = new List(
				json.filter(c => c.discoverable).map(c => c.cityCode),
			);
			const citiesMap = json.reduce(
				(acc, c) => acc.set(c.cityCode, new City(fromJS(c))),
				new OrderedMap(),
			);
			return state
				.set('isFetching', false)
				.set('cityCodes', cityCodes)
				.set('discoverableCityCodes', discoverableCityCodes)
				.set('citiesMap', citiesMap)
				.set('lastUpdated', receivedAt);
		}
		case ActionTypes.RECEIVE_NEARBY_CITY_CODES: {
			const { codes } = action;
			return state.set('closeByCityCodes', new List(codes));
		}
		case ActionTypes.RECEIVE_NEARBY_CITIES_FROM_LAT_LONG: {
			const { codes } = action;
			return state
				.set('nearByCityCodes', new List(codes))
				.set('isFetchingNearBy', false);
		}
		default:
			return state;
	}
};
