/* Node Dependencies */
import { ThunkAction } from 'redux-thunk';
import { Action } from 'redux';

/* Components */
import { notify } from 'Components/common/notify';

/* Actions */
import {
	requestCategories,
	receiveCategories,
	receiveCategoryMap,
} from 'Actions/categories';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { receiveProducts } from 'Actions/product';

/* Utilities */
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency, shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';

/* Constants */
import { GLOBAL_CITY_CODE } from 'Constants/constants';

export const fetchCategoriesByCityCode = ({
	cityCode = GLOBAL_CITY_CODE,
	lang = 'en'
}): ThunkAction<void, any, unknown, Action<string>> => (dispatch, getState) => {
	const cityCodeParam =
		cityCode && cityCode !== GLOBAL_CITY_CODE ? `city=${cityCode}` : '';
	const langParam = getApiLanguageParameter(lang);
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/category?${cityCodeParam}${langParam}`;
	if (!shouldFetch(getState(), url, 120)) return Promise.resolve();
	dispatch(requestCategories(cityCode));

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveCategories(cityCode, json, url));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};

export const fetchCategoryFeed = ({
	cityCode = GLOBAL_CITY_CODE,
	lang = 'en',
}): ThunkAction<void, any, unknown, Action<string>> => (dispatch, getState) => {
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const unavailableTours = '&include-unavailable=true';
	const cityCodeParam =
		cityCode && cityCode !== GLOBAL_CITY_CODE ? `city=${cityCode}` : '';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/category/feed?${cityCodeParam}${langParam}${currencyParam}${unavailableTours}`;
	if (!shouldFetch(getState(), url, 120)) return Promise.resolve();
	return fetch(url)
		.then(response => response.json())
		.then(json => {
			const { products, categoryMap } = json;
			dispatch(receiveProducts({ productCards: products }));
			dispatch(receiveCategoryMap(categoryMap, url));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};
