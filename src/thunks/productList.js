import { getCurrentCurrency, shouldFetch } from 'Utils/stateUtils';
import { decrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/common/notify';
import { receiveProductList, requestProductList } from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';

export const fetchProductList = ({
	cityCode,
	params,
	nextPageUrl = null,
	limit = 24,
	useSeatmapPrices = false,
	lang = 'en',
	req,
}) => (dispatch, getState) => {
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const discountedFuturesParams = '&include-discounted-futures=true';
	const unavailableTours = '&include-unavailable=true';
	const limitParam = params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
	const url = nextPageUrl
		? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
		: `${getApiCDNBaseUrl({
				state: getState(),
		  })}/api/v5/tour-group/list-by/city/${cityCode}?${params}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}${discountedFuturesParams}${unavailableTours}`;
	if (!shouldFetch(getState(), url, 10)) return Promise.resolve();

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

export const fetchProductListByTag = ({
	 cityCode,
	 params,
	 nextPageUrl = null,
	 limit = 24,
	 useSeatmapPrices = false,
	 lang = 'en',
	 req,
}) => (dispatch, getState) => {
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const discountedFuturesParams = '&include-discounted-futures=true';
	const unavailableTours = '&include-unavailable=true';
	const limitParam = params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
	const url = nextPageUrl
		? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
		: `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v5/tour-group/list-by/city/${cityCode}?${params}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}${discountedFuturesParams}${unavailableTours}`;
	if (!shouldFetch(getState(), url, 10)) return Promise.resolve();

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

