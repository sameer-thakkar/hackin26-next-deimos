import {
	receiveProduct,
	receiveProducts,
	requestProduct,
	requestProducts,
} from 'Actions/product';
import { decrementAPICount } from 'Actions/apiCount';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { getCurrentCurrency, shouldFetch } from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';

export const fetchProductCards = ({
	productIds,
	useSeatmapPrices = false,
	lang = 'en',
	req,
}) => (dispatch, getState) => {
	if (!productIds || !productIds.length) return Promise.resolve();
	dispatch(requestProducts({ productIds }));
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const discountedFuturesParams = '&include-discounted-futures=true';
	const unavailableTours = '&include-unavailable=true';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v5/tour-group/list?ids[]=${productIds.join(
		',',
	)}${langParam}${currencyParam}&use-seatmap-prices=${useSeatmapPrices}${discountedFuturesParams}${unavailableTours}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};
	return fetch(url, options)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveProducts({ productCards: json.tourGroups }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};

export const fetchProduct = ({
	id,
	useSeatmapPrices = false,
	lang = 'en',
	req,
	clientCurrencyCode,
}) => (dispatch, getState) => {
	const currencyCode = getCurrentCurrency(getState()) || clientCurrencyCode;
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const discountedFuturesParams = '&include-discounted-futures=true';
	const unavailableTours = '&include-unavailable=true';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v5/tour-group/get/${id}?fetch-collection-svg=false&fetch-all-listing-prices=1${langParam}${currencyParam}&use-seatmap-prices=${useSeatmapPrices}${discountedFuturesParams}${unavailableTours}`;
	if (!shouldFetch(getState(), url, 10)) return Promise.resolve();
	dispatch(requestProduct({ id }));
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};
	return fetch(url, options)
		.then(response => response.json())
		.then(productJson => {
			dispatch(receiveProduct({ productJson, url }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
