import Cookies from 'nookies';
import { COOKIE, CUSTOM_DIMENSIONS_KEYS } from 'Constants/constants';
import Analytics from 'Utils/analytics';

export const cityActions = {
	// using v2 actions to prevent collisions with previous reducer
	CHANGE_CITY: 'CHANGE_CITY',
	REQUEST_CITIES: 'REQUEST_CITIES',
	RECEIVE_CITIES: 'RECEIVE_CITIES',
	REQUEST_CITIES_V2: 'REQUEST_CITIES_V2',
	RECEIVE_CITIES_V2: 'RECEIVE_CITIES_V2',
};

export const changeCity = ({ cityCode = 'NEW_YORK', context = {} }) => {
	Cookies.set(context, COOKIE.CURRENT_CITY_CODE, cityCode, {
		httpOnly: false,
		path: '/',
	});

	// Updating the custom dimension: City
	Analytics.sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CITY,
		value: cityCode,
	});
	Analytics.sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CURRENT_CITY_CODE,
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
