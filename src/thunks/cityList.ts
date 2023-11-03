import { getCitySitemapPageListURLParams } from 'Utils/cityUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import { receiveCityListByParams, requestCityListByParams } from 'Actions/city';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

type TParams = { filter?: string; limit: string; offset: string };
export const fetchCitiesByParams =
	({ params }: { params: TParams }) =>
	(dispatch: any, getState: any) => {
		const { filter, limit, offset } = params;
		const urlParams = getCitySitemapPageListURLParams({
			filter,
			limit,
			offset,
		});
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v2/city/?${urlParams}`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestCityListByParams({ params: urlParams }));
		//fetching status in cityList
		//fetch / get city object from citiesMap
		// eslint-disable-next-line no-console
		console.log('---requestCityListByParams', { url, urlParams });

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				// eslint-disable-next-line no-console
				console.log('---receiveCityListByParams', {
					urlParams,
					len: json?.cities?.length,
					total: json?.total,
				});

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
