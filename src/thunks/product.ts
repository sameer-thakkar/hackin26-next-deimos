import { sendLog } from 'Server/logger';

import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency, shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveProduct,
	receiveProducts,
	receiveTranslatedProductContent,
	requestProduct,
	requestProducts,
	requestTranslatedProductContent,
} from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchProductCards =
	({ productIds, useSeatmapPrices = false, lang = 'en', req }: any) =>
	(dispatch: any, getState: any) => {
		if (!productIds || !productIds.length) return Promise.resolve();
		dispatch(requestProducts({ productIds }));
		const currencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const langParam = getApiLanguageParameter(lang);
		const unavailableTours = '&include-unavailable=true';
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v6/tour-groups/?ids[]=${productIds.join(
			',',
		)}${langParam}${currencyParam}&use-seatmap-prices=${useSeatmapPrices}${unavailableTours}`;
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

export const fetchProduct =
	({
		id,
		useSeatmapPrices = false,
		lang = 'en',
		req,
		clientCurrencyCode,
		secondaryCity,
		isTranslationRequest = false,
		message,
	}: any) =>
	(dispatch: any, getState: any) => {
		const fetchCollectionSVGParam = 'fetch-collection-svg=false';
		const fetchAllListingPricesParam = 'fetch-all-listing-prices=1';
		const langParam = getApiLanguageParameter(lang);
		const currencyCode =
			getCurrentCurrency(getState()) || clientCurrencyCode;
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);
		const useSeatmapPricesParam = `use-seatmap-prices=${useSeatmapPrices}`;
		const unavailableToursParam = 'include-unavailable=true';
		const secondaryCityParam = secondaryCity
			? `secondary-city=${secondaryCity}`
			: '';

		const queryParams = [
			fetchCollectionSVGParam,
			fetchAllListingPricesParam,
			langParam,
			currencyParam,
			useSeatmapPricesParam,
			unavailableToursParam,
			secondaryCityParam,
		];

		const queryString = queryParams.filter(query => !!query).join('&');
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v6/tour-groups/${id}?${queryString}`;

		if (!id) {
			sendLog({
				level: 'ERROR',
				message: `fetchProduct called without id - ${message}`,
			});
		}

		if (!shouldFetch(getState(), url, 10)) return Promise.resolve();

		if (isTranslationRequest) {
			dispatch(requestTranslatedProductContent({ productId: id }));
		} else {
			dispatch(requestProduct({ id }));
		}

		const requestOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), requestOptions);

		return fetch(url, options)
			.then(response => response.json())
			.then(productJson => {
				if (isTranslationRequest) {
					dispatch(
						receiveTranslatedProductContent({
							productJson,
							url,
						}),
					);
				} else {
					dispatch(
						receiveProduct({
							productJson,
							url,
						}),
					);
				}
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
