import { ActionTypes } from 'Actions/actions';
import { cityActions } from 'Actions/city';
import { referralActions } from 'Actions/referral';

const initialStateReducer = {
	cityByCode: {},
	countryByCode: {},
	currencyByCode: {},
	status: {},
};

export const cityReducer = (state = initialStateReducer, action: any) => {
	switch (action.type) {
		case cityActions.REQUEST_CITIES_V2: {
			return {
				...state,

				status: {
					...state['status'],
					isFetching: true,
				},
			};
		}
		case cityActions.RECEIVE_CITIES_V2: {
			const { json: cities } = action;
			const currencyByCode = cities.reduce((acc: any, c: any) => {
				const { code, ...otherProps } = c.country.currency;
				const res = {
					code,
					...otherProps,
				};
				return {
					...acc,
					code: res,
				};
			}, {});

			const countryByCode = cities.reduce((acc: any, c: any) => {
				const { code, displayName, currency } = c.country;
				const res = {
					displayName,
					currencyCode: currency.code,
				};
				return {
					...acc,
					[code]: res,
				};
			}, {});

			const cityByCode = cities.reduce((acc: any, c: any) => {
				const { cityCode, country, ...otherProps } = c;
				const res = {
					...otherProps,
					cityCode,
					countryCode: country.code,
				};
				return {
					...acc,
					cityCode: res,
				};
			}, {});

			return {
				...state,
				status: {
					...state['status'],
					isFetching: false,
				},
				currencyByCode: {
					...state['currencyByCode'],
					currencyByCode,
				},
				countryByCode: {
					...state['countryByCode'],
					countryByCode,
				},
				cityByCode: {
					...state['cityByCode'],
					cityByCode,
				},
			};
		}
		case referralActions.RECEIVE_REFERRAL_INFORMATION: {
			const { currency, currentUserCurrency } = action;
			const currencyByCode = {
				...{},
				[String(currency.code)]: currency,
			};
			if (currentUserCurrency) {
				const currentUserCurrencyByCode = {
					...{},
					[String(currentUserCurrency.code)]: currentUserCurrency,
				};
				state = {
					...state,
					currencyByCode: {
						...state.currencyByCode,
						currentUserCurrencyByCode,
					},
				};
			}
			return {
				...state,
				currencyByCode: {
					...state.currencyByCode,
					currencyByCode,
				},
			};
		}
		default:
			return state;
	}
};

const initialState = {
	currentCityCode: null,
	citiesMap: {},
	cityCodes: [],
	closeByCityCodes: [],
	nearByCityCodes: [],
	isFetching: false,
	isFetchingNearBy: false,
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const city = (state = initialState, action) => {
	switch (action.type) {
		case cityActions.CHANGE_CITY: {
			return {
				...state,
				currentCityCode: action.cityCode,
			};
		}
		case cityActions.REQUEST_CITIES: {
			return {
				...state,
				isFetching: true,
			};
		}
		case ActionTypes.REQUEST_NEARBY_CITIES_FROM_LAT_LONG: {
			return {
				...state,
				isFetchingNearBy: true,
			};
		}
		case cityActions.RECEIVE_CITIES: {
			const { json, receivedAt } = action;
			const cityCodes = json.map((c: any) => c.cityCode);
			const discoverableCityCodes = json
				.filter((c: any) => c.discoverable)
				.map((c: any) => c.cityCode);
			const citiesMap = json.reduce(
				(acc: any, c: any) => ({ ...acc, [c.cityCode]: c }),
				{},
			);
			return {
				...state,
				isFetching: false,
				cityCodes: cityCodes,
				discoverableCityCodes: discoverableCityCodes,
				citiesMap: citiesMap,
				lastUpdated: receivedAt,
			};
		}
		case ActionTypes.RECEIVE_NEARBY_CITY_CODES: {
			const { codes } = action;
			return {
				...state,
				closeByCityCodes: codes,
			};
		}
		case ActionTypes.RECEIVE_NEARBY_CITIES_FROM_LAT_LONG: {
			const { codes } = action;
			return {
				...state,
				nearByCityCodes: codes,
				isFetchingNearBy: false,
			};
		}
		default:
			return state;
	}
};
