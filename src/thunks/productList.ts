import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency, shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import { receiveProductList, requestProductList } from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

export const fetchProductList =
	({
		cityCode,
		params,
		nextPageUrl = null,
		limit = 12,
		useSeatmapPrices = false,
		lang = 'en',
		req,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';
		const limitParam =
			params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
		const url = nextPageUrl
			? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrl({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/city/${cityCode}?${params}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}${unavailableTours}`;
		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestProductList({ cityCode, params }));
		const options = req ? { headers: { cookie: req.headers.cookie } } : {};
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductList({
						cityCode,
						params,
						response: json,
						nextPage: nextPageUrl !== null,
						url,
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductListByCategoryId =
	({
		cityCode = GLOBAL_CITY_CODE,
		categoryId,
		params,
		nextPageUrl = null,
		limit = 12,
		useSeatmapPrices = false,
		lang = 'en',
		req,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';
		const cityParams =
			cityCode && cityCode !== GLOBAL_CITY_CODE
				? `&city=${cityCode}`
				: '';
		const limitParam =
			params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
		const url = nextPageUrl
			? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrl({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/category/${categoryId}?${params}${cityParams}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}${unavailableTours}`;
		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();
		dispatch(requestProductList({ cityCode, params }));
		const options = req ? { headers: { cookie: req.headers.cookie } } : {};
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductList({
						cityCode,
						params,
						response: json,
						nextPage: nextPageUrl !== null,
						url,
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductListBySubCategoryId =
	({
		cityCode = GLOBAL_CITY_CODE,
		subCategoryId,
		params,
		nextPageUrl = null,
		limit = 12,
		lang = 'en',
		req,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';
		const cityParams =
			cityCode && cityCode !== GLOBAL_CITY_CODE
				? `&city=${cityCode}`
				: '';
		const useSeatMap = `&use-seatmap-prices=1`;
		const limitParam =
			params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
		const url = nextPageUrl
			? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrl({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/sub-category/${subCategoryId}?${params}${cityParams}${limitParam}${currencyParam}${langParam}${unavailableTours}${useSeatMap}`;
		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestProductList({ cityCode, params }));
		const options = req ? { headers: { cookie: req.headers.cookie } } : {};
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductList({
						cityCode,
						params,
						response: json,
						nextPage: nextPageUrl !== null,
						url,
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductListByTag =
	({
		tag,
		cityCode,
		params,
		nextPageUrl = null,
		limit = 24,
		useSeatmapPrices = false,
		lang = 'en',
		req,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';
		const limitParam =
			params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
		const url = nextPageUrl
			? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrl({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/tag/${tag}?${params}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}${unavailableTours}`;
		dispatch(requestProductList({ cityCode, params }));
		const options = req ? { headers: { cookie: req.headers.cookie } } : {};
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductList({
						cityCode,
						params,
						response: json,
						nextPage: nextPageUrl !== null,
						url,
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};
