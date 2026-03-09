import { fetchCityByCode as fetchCityByCodeService } from 'Services/city/fetchCityByCode';

import { notify } from 'Components/common/notify';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { isServer } from 'Utils/envUtils';
import { getBaseRequestOptions } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCity,
	getCityCodes,
	getCurrentLanguageCode,
	getLastFetchedCitiesUrl,
	getTotalCitiesCount,
} from 'Utils/stateUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveCities,
	receiveCity,
	receiveNearByCities,
	requestCities,
	requestCityByCode,
	requestNearbyCities,
} from 'Actions/city';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import {
	LOG_CATEGORIES,
	LOG_LEVELS,
	NEARBY_CITIES_DEFAULT_LIMIT,
} from 'Constants/constants';

const shouldFetchCities = (state: any, currentUrl: string) => {
	const currentCitiesCount = getCityCodes(state)?.length;
	const totalCities = getTotalCitiesCount(state);
	const lastFetchedUrl = getLastFetchedCitiesUrl(state);

	// Check if we need to fetch due to URL changes or count conditions
	return (
		lastFetchedUrl !== currentUrl ||
		!currentCitiesCount ||
		currentCitiesCount < totalCities
	);
};

export const fetchCities =
	(spanContext?: any) => (dispatch: any, getState: any) => {
		const state = getState();
		const isDesktop = PlatformUtils.isDesktop();
		const platformParam = isDesktop ? 'DESKTOP' : 'WEB';
		const currentLanguageCode = getCurrentLanguageCode(state);

		const url = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v2/city/list/?platform=${platformParam}&language=${currentLanguageCode}`;

		dispatch(requestCities());
		const options = getBaseRequestOptions(state);

		if (!shouldFetchCities(state, url)) return Promise.resolve();
		const tracer = isServer() ? require('dd-trace') : null;
		const activeSpan = tracer?.scope()?.active();

		return fetch(url, options)
			.then(async response => {
				const responseJsonChildSpan = tracer
					? tracer?.startSpan('city_list_response_to_json', {
							childOf: spanContext ?? activeSpan,
					  })
					: null;
				try {
					return await response.json();
				} finally {
					responseJsonChildSpan?.finish();
				}
			})
			.then(citiesList => {
				const childSpan = tracer
					? tracer?.startSpan('receive_cities_list', {
							childOf: spanContext ?? activeSpan,
					  })
					: null;
				try {
					return dispatch(receiveCities(citiesList, url));
				} finally {
					childSpan?.finish();
				}
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchCityByCode =
	({ cityCode }: { cityCode: string }) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		if (getCity(state, cityCode)) return;
		const currentLanguageCode = getCurrentLanguageCode(state);
		dispatch(requestCityByCode(cityCode));
		const options = getBaseRequestOptions(state);
		return fetchCityByCodeService({
			cityCode,
			lang: currentLanguageCode,
			options,
		})
			.then(json => {
				dispatch(receiveCity(json));
			})
			.catch(err => {
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchNearByCities =
	// @ts-expect-error TS(7031): Binding element 'cityLatitude' implicitly has an '... Remove this comment to see the full error message


		({ cityCode }) =>
		(dispatch: any, getState: any) => {
			if (!cityCode) {
				sendCoralogixLog({
					title: `cityCode not defined`,
					severity: LOG_LEVELS.WARNING as any,
					methodName: 'fetchNearByCities',
					category: LOG_CATEGORIES.API_ERROR,
				});
				return;
			}

			const languageCode = getCurrentLanguageCode(getState());
			const url = `${getApiCDNBaseUrlV2({
				state: getState(),
			})}/api/v2/city/${cityCode}/nearby-cities?limit=${NEARBY_CITIES_DEFAULT_LIMIT}&language=${languageCode}`;
			dispatch(requestNearbyCities());
			const options = getBaseRequestOptions(getState());

			return fetch(url, options)
				.then(response => response.json())
				.then(json => {
					const { cities } = json;
					const cityCodes = cities
						.filter(
							(city: any) =>
								city.discoverable && city.cityCode !== cityCode,
						)
						.map((city: any) => city.cityCode);
					dispatch(receiveNearByCities(cityCodes, url));
				})
				.catch(err => {
					error(err);
					dispatch(decrementAPICount());
					notify.showNetworkError(err);
				});
		};
