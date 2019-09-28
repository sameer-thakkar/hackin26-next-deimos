/* eslint-disable max-len */
import StateUtils from '../utils/stateUtils';
import { decrementAPICount } from '../actions/apiCount';
import fetch from '../utils/fetchWrapper';
import LogUtils from '../utils/logUtils';
import UrlUtils from '../utils/urlUtils';
import { notify } from '../utils/notify';
import { receiveProductList, requestProductList } from '../actions/product';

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
	const currencyParam = currencyCode ? `&currency=${currencyCode}` : '';
	const limitParam = params.indexOf('limit=') > -1 ? '' : `&limit=${limit}`;
	const langParam = lang ? `&language=${lang}` : '';
	const url = nextPageUrl
		? `${UrlUtils.getApiCDNBaseUrl({ state: getState() })}${nextPageUrl}`
		: `${UrlUtils.getApiCDNBaseUrl({
				state: getState(),
		  })}/api/v5/tour-group/list-by/city/${cityCode}?${params}${limitParam}${currencyParam}${langParam}&use-seatmap-prices=${useSeatmapPrices}`;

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
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
