import { notify } from 'Components/common/notify';

import mapNewToOldCollectionCard from 'Utils/converters/collectionCard';
import mapNewToOldProductCard from 'Utils/converters/productCard';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { normalizeSearchCityCode } from 'Utils/searchUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { getApiCDNSearchUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { receiveSearchResults, requestSearchResults } from 'Actions/search';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { WORLD_WIDE_CITY_CODE } from 'Constants/constants';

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
		const normalizedCityCode = normalizeSearchCityCode(cityCode);
		dispatch(
			requestSearchResults({
				query,
				cityCode: normalizedCityCode,
				nextPageUrl,
				productOnly,
				isWorldWideSearch,
			}),
		);
		const getCityNameQuery = (code: any) =>
			code && code.toLowerCase() !== WORLD_WIDE_CITY_CODE
				? `&city=${code}`
				: '';
		const limit = 24;
		const type = productOnly ? 'product-cards' : 'collection-cards';
		const currencyCode = getCurrentCurrency(getState()) || 'USD';
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const url = `${getApiCDNSearchUrl()}${
			nextPageUrl ||
			`/api/v3/search/${type}/?query=${query}${getCityNameQuery(
				normalizedCityCode,
			)}&limit=${limit}${langParam}${currencyParam}`
		}`;
		dispatch(incrementAPICount());

		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				const key = productOnly ? 'productCards' : 'collectionCards';
				const nHits = json.result[key].items.length;
				const tHits = json.result[key].total;
				const nextUrl = json.result[key].nextUrl;
				let showMore = false;
				if (nextPageUrl) {
					showMore = true;
				}
				let results;
				if (productOnly) {
					results = json.result[key].items.map((x: any) =>
						mapNewToOldProductCard(x),
					);
				} else {
					results = json.result[key].items.map((x: any) =>
						mapNewToOldCollectionCard(x),
					);
				}

				dispatch(
					receiveSearchResults({
						query,
						cityCode: normalizedCityCode,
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
