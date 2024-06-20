import { ActionTypes } from 'Actions/actions';
import { cityActions } from 'Actions/city';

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
