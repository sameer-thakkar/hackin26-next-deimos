import queryParser from 'query-string';

import { notify } from 'Components/common/notify';

import { trackEvent } from 'Utils/analytics';
import { checkLastVisitedInDays } from 'Utils/dateUtils';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { generateFilterKey } from 'Utils/gen';
import { deDupeRecentProductIdList, read } from 'Utils/localStorageUtils';
import { error } from 'Utils/logUtils';
import { getProductFeedSortKey } from 'Utils/productUtils';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';
import {
	addQueryParamsToUrl,
	addQueryParamToString,
	getApiCDNBaseUrlV2,
	mergeQueryParams,
} from 'Utils/urlUtils';
import { sanitizePaginationParam } from 'Utils/validationUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveProductCardsByCollectionId,
	receiveProductList,
	receiveProductListByCity,
	receiveProductListByCollectionId,
	receiveRecentProductIdList,
	requestProductCardsByCollectionId,
	requestProductList,
	requestProductListByCity,
	requestProductListByCollectionId,
	requestRecentProductIdList,
} from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import type {
	TCityProductListThunkParam,
	TCollectionProductCardsThunkParam,
	TCollectionProductListThunkParam,
	TPersonaProductListThunkParam,
} from 'ReduxTypes/persona';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	AUTOMATED_PRODUCT_RANKING_BY_CATEGORY_VERSION,
	AUTOMATED_PRODUCT_RANKING_BY_SUBCATEGORY_VERSION,
	AUTOMATED_PRODUCT_RANKING_VERSION,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	QUERY_PARAM,
	RECENTLY_VIEWED_ENTITIES,
	SORT_MODE_KEY,
	SORT_ORDER_KEY,
	SORT_TYPE,
	SORT_TYPE_RECENTLY_VIEWED,
} from 'Constants/constants';

import { fetchProductCards } from './product';

const PRODUCTS_PAGINATION_OFFSET_FALLBACK = 0;

export const fetchProductList =
	({
		cityCode,
		params,
		nextPageUrl = null,
		limit = NEXT_NEW_PRODUCTS_PAGINATION,
		lang = 'en',
		req,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';

		// Parse and sanitize limit/offset params
		let parsedParams = queryParser.parse(params);
		const existingLimit = parsedParams[QUERY_PARAM.LIMIT];
		const sanitizedLimit = sanitizePaginationParam(
			existingLimit ?? limit,
			NEXT_NEW_PRODUCTS_PAGINATION,
		);
		parsedParams[QUERY_PARAM.LIMIT] = String(sanitizedLimit);

		if (parsedParams[QUERY_PARAM.OFFSET] !== undefined) {
			parsedParams[QUERY_PARAM.OFFSET] = String(
				sanitizePaginationParam(
					parsedParams[QUERY_PARAM.OFFSET] as
						| string
						| number
						| undefined,
					PRODUCTS_PAGINATION_OFFSET_FALLBACK,
				),
			);
		}

		// Merge additional params to avoid duplicates
		parsedParams = mergeQueryParams(parsedParams, [
			currencyParam,
			langParam,
			unavailableTours,
		]);

		const sanitizedParams = queryParser.stringify(parsedParams);

		const url = nextPageUrl
			? `${getApiCDNBaseUrlV2({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrlV2({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/city/${cityCode}?${sanitizedParams}`;

		dispatch(requestProductList({ cityCode, params }));
		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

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
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchRecentProductIdList =
	({
		cityCode = GLOBAL_CITY_CODE,
		lang = 'en',
	}: {
		cityCode: string;
		lang: string;
	}) =>
	(dispatch: any) => {
		const params = SORT_TYPE_RECENTLY_VIEWED;
		dispatch(requestRecentProductIdList({ cityCode, params }));
		let products = [];
		const dataFromLocal = read(RECENTLY_VIEWED_ENTITIES);
		products = dataFromLocal
			?.filter(
				({ entityType }: { entityType: string }) =>
					entityType === 'product',
			)
			?.filter(({ lastVisited }: { lastVisited: number }) =>
				lastVisited ? checkLastVisitedInDays(lastVisited, 30) : false,
			)
			?.sort((a: any, b: any) => b.lastVisited - a.lastVisited);

		if (cityCode && cityCode !== GLOBAL_CITY_CODE)
			products = products?.filter(
				({ cityCode: productCityCode }: any) =>
					productCityCode === cityCode,
			);
		else if (cityCode === GLOBAL_CITY_CODE)
			products = deDupeRecentProductIdList(products);

		const productIdList = products?.map((p: any) => p.id) || [];

		dispatch(
			receiveRecentProductIdList({ cityCode, params, productIdList }),
		);
		dispatch(
			fetchProductCards({
				productIds: productIdList,
				lang,
			}),
		);
	};

export const fetchProductListByCategoryId =
	({
		cityCode = GLOBAL_CITY_CODE,
		categoryId,
		params,
		nextPageUrl = null,
		limit = NEXT_NEW_PRODUCTS_PAGINATION,
		lang = 'en',
		req,
		subCategoryIds = [],
		defaultSortType = SORT_MODE_KEY.POPULARITY,
		defaultSortOrder = SORT_ORDER_KEY.DESC,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const cityParams =
			cityCode && cityCode !== GLOBAL_CITY_CODE
				? `&city=${cityCode}`
				: '';
		const subCategoryFilterParam = subCategoryIds.length
			? `&subCategoryIds=${subCategoryIds.join(', ')}`
			: '';
		let parsedQueryParams = queryParser.parse(params);

		parsedQueryParams = {
			...parsedQueryParams,
			[QUERY_PARAM.SRC_VERSION]:
				AUTOMATED_PRODUCT_RANKING_BY_CATEGORY_VERSION,
		};

		const hasSortParams =
			parsedQueryParams['sort-type'] !== undefined ||
			parsedQueryParams['sort-order'] !== undefined;

		if (!hasSortParams) {
			parsedQueryParams = {
				...parsedQueryParams,
				'sort-type': defaultSortType,
				'sort-order': defaultSortOrder,
			};
		}

		// Sanitize limit and offset params - always set limit (from params or function parameter)
		const existingLimit = parsedQueryParams[QUERY_PARAM.LIMIT];
		parsedQueryParams[QUERY_PARAM.LIMIT] = String(
			sanitizePaginationParam(
				existingLimit ?? limit,
				NEXT_NEW_PRODUCTS_PAGINATION,
			),
		);

		if (parsedQueryParams[QUERY_PARAM.OFFSET] !== undefined) {
			parsedQueryParams[QUERY_PARAM.OFFSET] = String(
				sanitizePaginationParam(
					parsedQueryParams[QUERY_PARAM.OFFSET] as
						| string
						| number
						| undefined,
					PRODUCTS_PAGINATION_OFFSET_FALLBACK,
				),
			);
		}

		// Merge additional params to avoid duplicates
		parsedQueryParams = mergeQueryParams(parsedQueryParams, [
			cityParams,
			currencyParam,
			langParam,
			subCategoryFilterParam,
		]);

		const parsedQueryParamsString =
			queryParser.stringify(parsedQueryParams);

		const url = nextPageUrl
			? `${getApiCDNBaseUrlV2({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrlV2({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/category/${categoryId}?${parsedQueryParamsString}`;
		if (!params.includes('categoryId')) {
			//adding categoryId here to be used as redux key
			params = addQueryParamToString(params, { categoryId });
		}
		if (!params.includes('subCategoryIds') && subCategoryIds.length) {
			params = addQueryParamToString(params, {
				subCategoryIds: generateFilterKey(
					...[...subCategoryIds].sort(),
				),
			});
		}
		dispatch(requestProductList({ cityCode, params }));
		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);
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
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductListBySubCategoryId =
	({
		cityCode = GLOBAL_CITY_CODE,
		subCategoryId,
		params,
		nextPageUrl = null,
		limit = NEXT_NEW_PRODUCTS_PAGINATION,
		lang = 'en',
		req,
		defaultSortType = SORT_MODE_KEY.POPULARITY,
		defaultSortOrder = SORT_ORDER_KEY.DESC,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const cityParams =
			cityCode && cityCode !== GLOBAL_CITY_CODE
				? `&city=${cityCode}`
				: '';
		const useSeatMap = `&use-seatmap-prices=1`;
		let parsedQueryParams = queryParser.parse(params);

		parsedQueryParams = {
			...parsedQueryParams,
			[QUERY_PARAM.SRC_VERSION]:
				AUTOMATED_PRODUCT_RANKING_BY_SUBCATEGORY_VERSION,
		};

		const hasSortParams =
			parsedQueryParams['sort-type'] !== undefined ||
			parsedQueryParams['sort-order'] !== undefined;

		if (!hasSortParams) {
			parsedQueryParams = {
				...parsedQueryParams,
				'sort-type': defaultSortType,
				'sort-order': defaultSortOrder,
			};
		}

		// Sanitize limit and offset params - always set limit (from params or function parameter)
		const existingLimit = parsedQueryParams[QUERY_PARAM.LIMIT];
		parsedQueryParams[QUERY_PARAM.LIMIT] = String(
			sanitizePaginationParam(
				existingLimit ?? limit,
				NEXT_NEW_PRODUCTS_PAGINATION,
			),
		);

		if (parsedQueryParams[QUERY_PARAM.OFFSET] !== undefined) {
			parsedQueryParams[QUERY_PARAM.OFFSET] = String(
				sanitizePaginationParam(
					parsedQueryParams[QUERY_PARAM.OFFSET] as
						| string
						| number
						| undefined,
					PRODUCTS_PAGINATION_OFFSET_FALLBACK,
				),
			);
		}

		// Merge additional params to avoid duplicates
		parsedQueryParams = mergeQueryParams(parsedQueryParams, [
			cityParams,
			currencyParam,
			langParam,
			useSeatMap,
		]);

		const parsedQueryParamsString =
			queryParser.stringify(parsedQueryParams);

		const url = nextPageUrl
			? `${getApiCDNBaseUrlV2({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrlV2({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/sub-category/${subCategoryId}?${parsedQueryParamsString}`;

		if (!params.includes('subCategoryId')) {
			//adding subCateogryId here to be used as redux key
			params = addQueryParamToString(params, {
				subCategoryId,
			});
		}
		dispatch(requestProductList({ cityCode, params }));
		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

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
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductListByTag =
	({
		tag,
		cityCode,
		params,
		nextPageUrl = null,
		limit = 24,
		lang = 'en',
		req,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);

		// Parse and sanitize limit/offset params
		let parsedParams = queryParser.parse(params);
		const existingLimit = parsedParams[QUERY_PARAM.LIMIT];
		const sanitizedLimit = sanitizePaginationParam(
			existingLimit ?? limit,
			24,
		);
		parsedParams[QUERY_PARAM.LIMIT] = String(sanitizedLimit);

		if (parsedParams[QUERY_PARAM.OFFSET] !== undefined) {
			parsedParams[QUERY_PARAM.OFFSET] = String(
				sanitizePaginationParam(
					parsedParams[QUERY_PARAM.OFFSET] as
						| string
						| number
						| undefined,
					PRODUCTS_PAGINATION_OFFSET_FALLBACK,
				),
			);
		}

		// Merge additional params to avoid duplicates
		parsedParams = mergeQueryParams(parsedParams, [
			currencyParam,
			langParam,
		]);

		const sanitizedParams = queryParser.stringify(parsedParams);

		const url = nextPageUrl
			? `${getApiCDNBaseUrlV2({ state: getState() })}${nextPageUrl}`
			: `${getApiCDNBaseUrlV2({
					state: getState(),
			  })}/api/v6/tour-groups/list-by/tag/${tag}?${sanitizedParams}`;
		dispatch(requestProductList({ cityCode, params }));
		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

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
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductListByPersonaId =
	({
		city,
		personaAffinityId,
		offset = 0,
		limit = NEXT_NEW_PRODUCTS_PAGINATION,
		useSeatMap = true,
		includeHidden = false,
		includeUnavailable = false,
		req,
		categories = [],
		subCategories = [],
	}: TPersonaProductListThunkParam) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();
		const currencyCode = getCurrentCurrency(state);
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const urlBase = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v6/tour-groups/list-by/persona-affinity/${personaAffinityId}`;

		const url = `${addQueryParamsToUrl(urlBase, {
			city,
			'use-seatmap-prices': useSeatMap ? 1 : 0,
			'include-hidden': includeHidden,
			'include-unavailable': includeUnavailable,
			language: lang,
			offset: sanitizePaginationParam(
				offset,
				PRODUCTS_PAGINATION_OFFSET_FALLBACK,
			),
			limit: sanitizePaginationParam(limit, NEXT_NEW_PRODUCTS_PAGINATION),
			categoryIds: categories.join(','),
			subCategoryIds: subCategories.join(','),
		})!}${currencyParam}`;

		const personaParam = `pa-${personaAffinityId}-${
			generateFilterKey(...[...categories, ...subCategories].sort()) ||
			'DEFAULT'
		}`;

		dispatch(
			requestProductList({
				cityCode: city.toUpperCase(),
				params: personaParam,
			}),
		);
		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductList({
						cityCode: city.toUpperCase(),
						params: personaParam,
						response: json,
						url,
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

export const fetchProductListByCollectionId =
	({
		collectionId = '',
		limit,
		offset = 0,
		sortType = SORT_MODE_KEY.POPULARITY,
		productFeedKeyIdentifier = '',
		useSeatMapPrices = true,
		includeHidden = false,
		includeUnavailable = false,
		nextPage = false,
	}: TCollectionProductListThunkParam) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();
		const currencyCode = getCurrentCurrency(state);
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const urlBase = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v6/tour-groups/list-by/collection/${collectionId}`;

		const url = `${addQueryParamsToUrl(urlBase, {
			language: lang,
			offset: sanitizePaginationParam(
				offset,
				PRODUCTS_PAGINATION_OFFSET_FALLBACK,
			),
			limit: sanitizePaginationParam(limit, NEXT_NEW_PRODUCTS_PAGINATION),
			'use-seatmap-prices': useSeatMapPrices ? 1 : 0,
			'include-hidden': includeHidden,
			'include-unavailable': includeUnavailable,
		})!}${currencyParam}`;

		const params = getProductFeedSortKey({
			sortType,
			ids: [productFeedKeyIdentifier],
		});

		dispatch(
			requestProductListByCollectionId({
				collectionId,
				params,
			}),
		);

		const options = getBaseRequestOptions(getState());
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductListByCollectionId({
						collectionId,
						params,
						response: json,
						nextPage,
						url,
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

export const fetchProductCardsByCityCode =
	({
		cityCode = '',
		limit,
		offset,
		sortType = SORT_MODE_KEY.POPULARITY,
		filterType = '',
		subCategories = [],
		pageNumber,
	}: TCityProductListThunkParam) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();
		const currencyCode = getCurrentCurrency(state);
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);

		const urlBase = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v3/cities/${cityCode}/product-cards/`;

		const sanitizedOffset = sanitizePaginationParam(
			offset,
			PRODUCTS_PAGINATION_OFFSET_FALLBACK,
		);
		const sanitizedLimit = sanitizePaginationParam(
			limit,
			NEXT_NEW_PRODUCTS_PAGINATION,
		);
		const url = `${addQueryParamsToUrl(urlBase, {
			language: lang,
			offset: sanitizedOffset,
			limit: sanitizedLimit,
			subcategories: subCategories?.join(',') || '',
			'sort-type': sortType,
			...(filterType && { 'filter-type': filterType }),
		})!}${currencyParam}`;
		if (filterType) subCategories?.push(filterType);
		const params = getProductFeedSortKey({
			sortType,
			ids: subCategories,
		});

		dispatch(
			requestProductListByCity({
				cityCode: cityCode.toUpperCase(),
				params,
			}),
		);

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductListByCity({
						cityCode: cityCode.toUpperCase(),
						params,
						response: json,
						nextPage: true,
						url,
					}),
				);
				const { result } = json;
				const { productCards } = result;
				const { total } = productCards;
				if (sortType === SORT_TYPE.DISCOUNT && pageNumber) {
					trackEvent({
						eventName: ANALYTICS_EVENTS.INFINITE_SCROLL_PAGE_LOAD,
						[ANALYTICS_PROPERTIES.PAGE_NUMBER]: pageNumber,
						[ANALYTICS_PROPERTIES.LIMIT]: sanitizedLimit,
						[ANALYTICS_PROPERTIES.TOTAL_CARDS]: total,
					});
				}
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};

export const fetchProductCardsByCollectionId =
	({
		collectionId = '',
		limit,
		offset = 0,
		sortType = SORT_MODE_KEY.POPULARITY,
		productFeedKeyIdentifier = '',
		nextPage = false,
	}: TCollectionProductCardsThunkParam) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();
		const currencyCode = getCurrentCurrency(state);
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);

		const urlBase = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v2/collections/${collectionId}/product-cards/`;

		const sanitizedOffset = sanitizePaginationParam(
			offset,
			PRODUCTS_PAGINATION_OFFSET_FALLBACK,
		);
		const sanitizedLimit = sanitizePaginationParam(
			limit,
			NEXT_NEW_PRODUCTS_PAGINATION,
		);
		const url = `${addQueryParamsToUrl(urlBase, {
			language: lang,
			offset: sanitizedOffset,
			limit: sanitizedLimit,
			'sort-type': sortType,
			'src-version': AUTOMATED_PRODUCT_RANKING_VERSION,
		})!}${currencyParam}`;
		const params = getProductFeedSortKey({
			sortType,
			ids: [productFeedKeyIdentifier],
		});

		dispatch(
			requestProductCardsByCollectionId({
				collectionId,
				params,
			}),
		);

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveProductCardsByCollectionId({
						collectionId,
						params,
						response: json,
						nextPage,
						url,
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
