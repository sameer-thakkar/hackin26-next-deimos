import { notify } from 'Components/common/notify';

import { getBaseRequestOptions } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentLanguageCode, shouldFetch } from 'Utils/stateUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveCategoriesByPersona,
	receivePersonasByCity,
	requestCategoriesByPersona,
	requestPersonasByCity,
} from 'Actions/persona';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import type {
	TPersonaCategoryThunkParam,
	TPersonaThunkParam,
} from 'ReduxTypes/persona';

export const fetchPersonasByCity =
	({
		city,
		productCountFilter = 3,
		includeHidden = false,
		includeUnavailable = false,
	}: TPersonaThunkParam) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();

		const urlBase = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v1/persona-affinities`;
		const url = addQueryParamsToUrl(urlBase, {
			city,
			'product-count-filter': productCountFilter,
			'include-hidden': includeHidden,
			'include-unavailable': includeUnavailable,
			language: lang,
		})!;

		if (!shouldFetch(state, url, 120)) return Promise.resolve();

		dispatch(requestPersonasByCity({ city }));
		const options = getBaseRequestOptions(getState());

		return fetch(url, options)
			.then(response => response.json())
			.then(json =>
				dispatch(
					receivePersonasByCity({
						city,
						response: json,
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchCategoriesByPersona =
	({
		personaAffinityId,
		city,
		categoryProductCountFilter = 3,
		includeHidden = false,
		includeUnavailable = false,
	}: TPersonaCategoryThunkParam) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();

		const urlBase = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v1/persona-affinities/${personaAffinityId}/category`;
		const url = addQueryParamsToUrl(urlBase, {
			city,
			'category-product-count-filter': categoryProductCountFilter,
			'include-hidden': includeHidden,
			'include-unavailable': includeUnavailable,
			language: lang,
		})!;

		if (!shouldFetch(state, url, 120)) return Promise.resolve();

		dispatch(requestCategoriesByPersona({ city, personaAffinityId }));
		const options = getBaseRequestOptions(getState());

		return fetch(url, options)
			.then(response => response.json())
			.then(json =>
				dispatch(
					receiveCategoriesByPersona({
						city,
						response: json,
						personaAffinityId,
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
