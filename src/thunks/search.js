import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { receiveSearchResults, requestSearchResults } from 'Actions/search';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchSearchResults =
	({
		query,
		cityCode,
		nextPageUrl,
		lang = 'en',
		productOnly = true,
		req,
		isWorldWideSearch = false,
	}) =>
	(dispatch, getState) => {
		dispatch(
			requestSearchResults({
				query,
				cityCode,
				nextPageUrl,
				productOnly,
				isWorldWideSearch,
			}),
		);
		const getCityNameQuery = code =>
			code ? `&city=${code.toLowerCase()}` : '';
		const limit = 24;
		const type = productOnly ? 'products' : 'collections';
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const url =
			nextPageUrl ||
			`${getApiBaseUrl()}/api/v2/search/${type}?q=${query}${getCityNameQuery(
				cityCode,
			)}&limit=${limit}${langParam}${currencyParam}`;
		dispatch(incrementAPICount());

		const options = req ? { headers: { cookie: req.headers.cookie } } : {};
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				const nHits = json.pageData.items.length;
				const tHits = json.pageData.total;
				const nextUrl = json.pageData.nextUrl;
				let showMore = false;
				if (nextPageUrl) {
					showMore = true;
				}
				const currenciesMap = {};
				let results;
				if (productOnly) {
					let currency = null;
					if (json.currencies && json.currencies.length > 0) {
						currency = json.currencies[0].code;
					} else {
						json.cities.forEach(x => {
							currenciesMap[x.cityCode] = x.country.currency.code;
						});
					}
					results = json.pageData.items.map(x => {
						x.currencyCode = currency || currenciesMap[x.cityCode]; // eslint-disable-line no-param-reassign
						return x;
					});
				} else {
					results = json.pageData.items.map(x => x);
				}
				dispatch(
					receiveSearchResults({
						query,
						cityCode,
						results,
						nHits,
						tHits,
						nextPageUrl: nextUrl,
						productOnly,
						showMore,
						isWorldWideSearch,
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
