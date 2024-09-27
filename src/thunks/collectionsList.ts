import { notify } from 'Components/common/notify';

import {
	getCollectionListSortKey,
	getCollectionSitemapPageListURLParams,
} from 'Utils/collectionsUtils';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import {
	getCurrentCurrency,
	getCurrentLanguageCode,
	shouldFetch,
} from 'Utils/stateUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveCollectionListByCity,
	receiveCollectionListByParams,
	requestCollectionListByCity,
	requestCollectionListByParams,
} from 'Actions/collections';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

type TParams = { filter?: string; limit: string; offset: string };
export const fetchCollectionsByParams =
	({ params, lang = 'en' }: { params: TParams; lang?: string }) =>
	(dispatch: any, getState: any) => {
		const { filter, limit, offset } = params;
		const urlParams = getCollectionSitemapPageListURLParams({
			filter,
			limit,
			offset,
		});
		const langParam = getApiLanguageParameter(lang);

		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v1/collection/visual-sitemap/?${urlParams}${langParam}&fallback-to-english=true`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestCollectionListByParams({ params: urlParams }));
		const options = getBaseRequestOptions(getState());

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveCollectionListByParams({
						params: urlParams,
						response: json,
						receivedAt: Date.now(),
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
			});
	};

type TFetchCollectionsByCityCode = {
	limit: string;
	offset: string;
	cityCode: string;
	sortType: string;
};
export const fetchCollectionsByCityCode =
	({ limit, offset, cityCode, sortType }: TFetchCollectionsByCityCode) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const currencyCode = getCurrentCurrency(state);
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const lang = getCurrentLanguageCode(state).toUpperCase();

		const urlBase = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v3/cities/${cityCode}/collection-cards/`;

		const finalUrl = `${addQueryParamsToUrl(urlBase, {
			language: lang,
			limit,
			offset,
			'sort-type': sortType,
		})}${currencyParam}`;

		const params = getCollectionListSortKey(sortType);

		if (!shouldFetch(getState(), finalUrl, 120)) return Promise.resolve();

		dispatch(requestCollectionListByCity({ cityCode, params }));
		const options = getBaseRequestOptions(getState());

		return fetch(finalUrl, options)
			.then(response => response.json())
			.then(json => {
				const { result } = json;
				const { collectionCards } = result;
				const { nextOffset } = collectionCards;
				const payload = {
					cityCode,
					params,
					nextPage: nextOffset ? true : false,
					receivedAt: Date.now(),
					isFetching: false,
					response: json,
				};
				dispatch(receiveCollectionListByCity({ payload }));
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(finalUrl, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};
