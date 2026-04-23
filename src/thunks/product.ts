import type { Dispatch } from 'redux';

import { notify } from 'Components/common/notify';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { isServer } from 'Utils/envUtils';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import {
	addQueryParamToString,
	getApiCDNBaseUrl,
	getApiCDNBaseUrlV2,
} from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveBulkProductExtendedMedia,
	receiveProduct,
	receiveProductFeatureFlags,
	receiveProducts,
	receiveTranslatedProductContent,
	requestBulkProductExtendedMedia,
	requestProduct,
	requestProducts,
	requestTranslatedProductContent,
} from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

export const fetchProductCards =
	({ productIds, lang = 'en', req }: any) =>
	(dispatch: any, getState: any) => {
		if (!productIds || !productIds.length) return Promise.resolve();
		dispatch(requestProducts({ productIds }));
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';
		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v6/tour-groups/?ids[]=${productIds.join(
			',',
		)}${langParam}${currencyParam}${unavailableTours}`;
		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(receiveProducts({ productCards: json.tourGroups }));
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchVariants =
	({
		tourGroupIds,
		lang = 'en',
		currencyCode,
		populateTours = false,
		req,
	}: {
		tourGroupIds: string | number | (string | number)[];
		lang: string;
		currencyCode: string;
		populateTours?: boolean;
		req?: any;
	}) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const langParam = getApiLanguageParameter(lang);
		const currencyParam = getApiCurrencyParameter(state, currencyCode);
		const populateToursParam = populateTours ? `&populate-tours=true` : '';
		const tourGroupIdsParam = Array.isArray(tourGroupIds)
			? `tour-group-ids[]=${tourGroupIds.join(',')}`
			: `tour-group-ids=${tourGroupIds}`;
		const queryParams = [
			langParam,
			currencyParam,
			populateToursParam,
			tourGroupIdsParam,
		];
		const queryString = queryParams.filter(query => !!query).join('&');

		const url = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v7/tour-groups/variants?${queryString}`;

		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(state, requestOptions);

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				return json.tourGroupVariants;
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchProduct =
	({
		id,
		lang = 'en',
		req,
		clientCurrencyCode,
		secondaryCity,
		isTranslationRequest = false,
		message,
	}: any) =>
	(dispatch: any, getState: any) => {
		const langParam = getApiLanguageParameter(lang);
		const currencyCode =
			getCurrentCurrency(getState()) || clientCurrencyCode;

		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const secondaryCityParam = secondaryCity
			? `secondary-city=${secondaryCity}`
			: '';

		const queryParams = [langParam, currencyParam, secondaryCityParam];

		const queryString = queryParams.filter(query => !!query).join('&');
		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v6/tour-groups/${id}?${queryString}`;

		if (!id) {
			sendCoralogixLog({
				title: `fetchProduct called without id`,
				severity: LOG_LEVELS.WARNING as any,
				methodName: 'fetchProducts',
				metaData: message,
				category: LOG_CATEGORIES.API_ERROR,
			});
			return Promise.reject(new Error('fetchProduct called without id'));
		}

		if (isTranslationRequest) {
			dispatch(requestTranslatedProductContent({ productId: id }));
		} else {
			dispatch(requestProduct({ id }));
		}

		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

		const fetchProductPromise = fetch(url, options).then(response =>
			response.json(),
		);
		const fetchVariantsPromise = dispatch(
			fetchVariants({
				tourGroupIds: id,
				lang,
				currencyCode,
				populateTours: true,
				req,
			}),
		);

		return Promise.all([fetchProductPromise, fetchVariantsPromise])
			.then(([productJson, variantsJson]) => {
				// eslint-disable-next-line @typescript-eslint/no-var-requires
				const tracer = isServer() ? require('dd-trace') : null;
				const span = tracer?.startSpan('receive_product_dispatch', {
					childOf: tracer?.scope()?.active(),
				});
				if (isTranslationRequest) {
					dispatch(
						receiveTranslatedProductContent({
							productJson,
							variantsJson,
							url,
						}),
					);
				} else {
					dispatch(
						receiveProduct({
							productJson,
							variantsJson,
							url,
						}),
					);
				}
				span?.finish();
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchProductFeatureFlags =
	({ id }: { id: string | number }) =>
	(dispatch: Dispatch, getState: any) => {
		if (!id) {
			sendCoralogixLog({
				title: 'product id not found for fetching feature flags',
				severity: LOG_LEVELS.WARNING as any,
				methodName: 'fetchProductFeatureFlags',
				category: LOG_CATEGORIES.TGID_NOT_FOUND,
			});
			return;
		}
		const hostName = getApiCDNBaseUrl({ state: getState() });
		const featureFlagsAPIEndpoint = `${hostName}${
			ENDPOINTS.FEATURE_FLAGS
		}${String(id)}`;

		return fetch(featureFlagsAPIEndpoint)
			.then(response => response.json())
			.then(featureFlags => {
				dispatch(receiveProductFeatureFlags({ id, featureFlags }));
			})
			.catch(err => {
				//no-op
				sendCoralogixLog({
					title: 'failed to fetch product feature flags',
					severity: LOG_LEVELS.ERROR as any,
					metaData: err,
					methodName: 'fetchProductFeatureFlags',
					category: LOG_CATEGORIES.API_ERROR,
				});
				return Promise.resolve();
			});
	};

export const bulkFetchProductExtendedMedia =
	({
		productIds,
		resourceType = 'MB_EXPERIENCE',
	}: {
		productIds: number[];
		resourceType?: 'MB_EXPERIENCE';
	}) =>
	(dispatch: Dispatch, getState: any) => {
		const uniqueProductIds = Array.from(new Set(productIds));
		const queryParams = addQueryParamToString('', {
			'resource-type': resourceType,
			'resource-entity-ids': uniqueProductIds.join(','),
		});

		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v1/media/?${queryParams}`;

		const options = getBaseRequestOptions(getState());

		dispatch(
			requestBulkProductExtendedMedia({ productIds: uniqueProductIds }),
		);

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveBulkProductExtendedMedia({
						productIds: uniqueProductIds,
						media: json.resourceEntityMedias,
					}),
				);
			})
			.catch(err => {
				error(err);
				notify.showNetworkError(err);
			});
	};
