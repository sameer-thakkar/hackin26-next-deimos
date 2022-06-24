import Cookies from 'nookies';
import { ActionTypes } from 'Actions/actions';
import { sendVariableToDataLayer } from 'Utils/analytics';
import { COOKIE, DATA_SOURCE_TYPE } from 'Constants/constants';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const requestCurrencies = () => ({
	type: ActionTypes.REQUEST_CURRENCIES,
});

export const receiveCurrencies = ({
	currenciesList,
	dataSource = DATA_SOURCE_TYPE.API,
	url,
}) => ({
	currenciesList,
	dataSource,
	url,
	type: ActionTypes.RECEIVE_CURRENCIES,
	receivedAt: Date.now(),
});

export const changeCurrency = ({ currencyCode = 'USD', context = {} }) => {
	Cookies.set(context, COOKIE.CURRENT_CURRENCY, currencyCode, {
		httpOnly: false,
		path: '/',
	});

	// Setting the updated Custom Dimension - Currency
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.CURRENCY,
		value: currencyCode,
	});
	return {
		currency: currencyCode,
		type: ActionTypes.CHANGE_CURRENCY,
	};
};

export const setGeoLocationCurrency = ({ currencyCode = 'USD' }) => ({
	currency: currencyCode,
	type: ActionTypes.SET_GEOLOCATION_CURRENCY,
});
