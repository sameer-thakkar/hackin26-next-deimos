/* Node Dependencies */
import { ThunkAction } from 'redux-thunk';
import { Action } from 'redux';

/* Components */
import { notify } from 'Components/common/notify';

/* Actions */
import {
	requestCategories,
	receiveCategories,
	receiveCategorySections,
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

export const fetchCategoriesByCityCode =
	({
		cityCode = GLOBAL_CITY_CODE,
		lang = 'en',
	}): ThunkAction<void, any, unknown, Action<string>> =>
	(dispatch, getState) => {
		const cityCodeParam =
			cityCode && cityCode !== GLOBAL_CITY_CODE ? `city=${cityCode}` : '';
		const langParam = getApiLanguageParameter(lang);
		const unavailableToursParam = 'include-unavailable=true';
		const hiddenToursParam = 'include-hidden=true';

		const queryParams = [
			cityCodeParam,
			unavailableToursParam,
			hiddenToursParam,
		];
		let queryString = queryParams.filter(query => !!query).join('&');
		queryString += langParam;

		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v2/category?${queryString}`;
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

export const fetchCategoryFeed =
	({
		cityCode = GLOBAL_CITY_CODE,
		lang = 'en',
	}): ThunkAction<void, any, unknown, Action<string>> =>
	(dispatch, getState) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=1';
		const cityCodeParam =
			cityCode && cityCode !== GLOBAL_CITY_CODE ? cityCode : '';
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v2/city/${cityCodeParam}/sections?${currencyParam}${langParam}${unavailableTours}`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();
		return fetch(url)
			.then(response => response.json())
			.then(json => {
				const { sections, city } = json;
				const productCards = sections.reduce(
					(acc, section) => [...acc, ...section.tourGroups],
					[],
				);
				dispatch(receiveProducts({ productCards }));
				dispatch(receiveCategorySections(sections, city));
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};
