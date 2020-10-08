import {
	receiveCategories,
	receiveCategoryMap,
	receiveSafetyCategory,
} from 'Actions/category';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency, shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/common/notify';
import { receiveProducts } from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import { ifProductIncludesSafetyDetails } from 'Utils/productUtils';

export const fetchCategoryFeed = ({ categoryId, depth = 1, lang = 'en' }) => (
	dispatch,
	getState,
) => {
	const depthParam = depth ? `&depth=${depth}` : '';
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const discountedFuturesParams = '&include-discounted-futures=true';
	const unavailableTours = '&include-unavailable=true';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/feed/category/get/${categoryId}?${depthParam}${langParam}${currencyParam}${discountedFuturesParams}${unavailableTours}`;
	if (!shouldFetch(getState(), url, 10)) return Promise.resolve();

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			// NOTE: its important that category-map goes after products & categories
			const productMap = json.products;
			const ifSafetyProductsExists = ifProductIncludesSafetyDetails(
				productMap,
			);
			if (ifSafetyProductsExists) {
				dispatch(
					receiveSafetyCategory({
						categoryId,
					}),
				);
			}
			dispatch(receiveProducts({ productCards: json.products }));
			dispatch(
				receiveCategories({
					categories: json.categories,
					statusKey: `${categoryId}:${depth}`,
					url,
				}),
			);
			dispatch(receiveCategoryMap({ categoryMap: json.categoryMap }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};

export const fetchCityFeed = ({ cityCode, depth = 1, lang = 'en' }) => (
	dispatch,
	getState,
) => {
	const depthParam = depth ? `&depth=${depth}` : '';
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const discountedFuturesParams = '&include-discounted-futures=true';
	const unavailableTours = '&include-unavailable=true';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/feed/city/get/${cityCode}?${langParam}${depthParam}${currencyParam}${discountedFuturesParams}${unavailableTours}`;
	if (!shouldFetch(getState(), url, 10)) return Promise.resolve();

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			// NOTE: its important that category-map goes after products & categories
			dispatch(receiveProducts({ productCards: json.products }));
			dispatch(
				receiveCategories({
					categories: json.categories,
					statusKey: `${cityCode}:${depth}`,
					url,
				}),
			);
			dispatch(receiveCategoryMap({ categoryMap: json.categoryMap }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};
