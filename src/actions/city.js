import Cookies from 'nookies';

import { sendVariableToDataLayer } from 'Utils/analytics';
import { saveCityToLocalStorage } from 'Utils/cityUtils';

import { ActionTypes } from 'Actions/actions';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	COOKIE,
	DIGITAL_EXPERIENCE_CITY_CODE,
	RECENTLY_VIEWED_CITIES_KEY,
} from 'Constants/constants';

export const cityActions = {
	// using v2 actions to prevent collisions with previous reducer
	CHANGE_CITY: 'CHANGE_CITY',
	REQUEST_CITIES: 'REQUEST_CITIES',
	RECEIVE_CITIES: 'RECEIVE_CITIES',
	REQUEST_CITIES_V2: 'REQUEST_CITIES_V2',
	RECEIVE_CITIES_V2: 'RECEIVE_CITIES_V2',
};

export const changeCity = ({ cityCode, context = {} }) => {
	Cookies.set(context, COOKIE.CURRENT_CITY_CODE, cityCode, {
		httpOnly: false,
		path: '/',
	});

	if (cityCode !== DIGITAL_EXPERIENCE_CITY_CODE) {
		saveCityToLocalStorage({
			key: RECENTLY_VIEWED_CITIES_KEY,
			value: cityCode,
		});
	}

	// Updating the custom dimension: City
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.CITY,
		value: cityCode,
	});
	return {
		cityCode,
		type: cityActions.CHANGE_CITY,
	};
};

export const requestCities = () => ({
	type: cityActions.REQUEST_CITIES,
});

export const requestNearbyCities = () => ({
	type: ActionTypes.REQUEST_NEARBY_CITIES_FROM_LAT_LONG,
});

export const receiveCities = (json, url) => ({
	url,
	json,
	type: cityActions.RECEIVE_CITIES,
	receivedAt: Date.now(),
});

export const receiveCitiesV2 = (json, url) => ({
	url,
	json,
	type: cityActions.RECEIVE_CITIES_V2,
	receivedAt: Date.now(),
});

export const receiveCloseByCities = codes => ({
	type: ActionTypes.RECEIVE_NEARBY_CITY_CODES,
	codes,
});

export const receiveNearByCities = (codes, url) => ({
	type: ActionTypes.RECEIVE_NEARBY_CITIES_FROM_LAT_LONG,
	codes,
	url,
});
