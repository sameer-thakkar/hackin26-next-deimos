import { getCitySitemapPageListURLParams } from 'Utils/cityUtils';
import { getBaseRequestOptions } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import { receiveCityListByParams, requestCityListByParams } from 'Actions/city';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

type TParams = { filter?: string };
export const fetchCitiesByParams =
	({ params }: { params: TParams }) =>
	(dispatch: any, getState: any) => {
		const { filter } = params;
		const urlParams = getCitySitemapPageListURLParams({
			filter,
		});
		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v2/city/?${urlParams}`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestCityListByParams({ params: urlParams }));
		//fetching status in cityList
		//fetch / get city object from citiesMap
		const options = getBaseRequestOptions(getState());

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveCityListByParams({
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
