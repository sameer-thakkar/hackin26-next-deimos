import StateUtils from 'Utils/stateUtils';
import { decrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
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
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const limitParam = params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
	const discountedFuturesParams = '&include-discounted-futures=true';
	const url = nextPageUrl
		? `${getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
		: `${getApiCDNBaseUrl({
				state: getState(),
		  })}/api/v5/tour-group/list-by/city/${cityCode}?${params}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}${discountedFuturesParams}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();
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
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
