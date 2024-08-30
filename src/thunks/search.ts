import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { getApiCDNSearchUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { receiveSearchResults, requestSearchResults } from 'Actions/search';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchSearchResults =
	({
		// @ts-expect-error TS(7031): Binding element 'query' implicitly has an 'any' ty... Remove this comment to see the full error message
		query,
		// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
		cityCode,
		// @ts-expect-error TS(7031): Binding element 'nextPageUrl' implicitly has an 'a... Remove this comment to see the full error message
		nextPageUrl,
		lang = 'en',
		productOnly = true,
		// @ts-expect-error TS(7031): Binding element 'req' implicitly has an 'any' type... Remove this comment to see the full error message
		req,
		isWorldWideSearch = false,
	}) =>
	(dispatch: any, getState: any) => {
		dispatch(
			requestSearchResults({
				query,
				cityCode,
				nextPageUrl,
				productOnly,
				isWorldWideSearch,
			}),
		);
		const getCityNameQuery = (code: any) =>
			code ? `&city=${code.toLowerCase()}` : '';
		const limit = 24;
		const type = productOnly ? 'products' : 'collections';
		const currencyCode = getCurrentCurrency(getState()) || 'USD';
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const url =
			nextPageUrl ||
			`${getApiCDNSearchUrl({
				state: getState(),
			})}/api/v2/search/${type}?q=${query}${getCityNameQuery(
				cityCode,
			)}&limit=${limit}${langParam}${currencyParam}`;
		dispatch(incrementAPICount());

		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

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
					// @ts-expect-error TS(7034): Variable 'currency' implicitly has type 'any' in s... Remove this comment to see the full error message
					let currency = null;
					if (json.currencies && json.currencies.length > 0) {
						currency = json.currencies[0].code;
					} else {
						json.cities.forEach((x: any) => {
							// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
							currenciesMap[x.cityCode] = x.country.currency.code;
						});
					}
					results = json.pageData.items.map((x: any) => {
						// @ts-expect-error TS(7005): Variable 'currency' implicitly has an 'any' type.
						x.currencyCode = currency || currenciesMap[x.cityCode]; // eslint-disable-line no-param-reassign
						return x;
					});
				} else {
					results = json.pageData.items.map((x: any) => x);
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
