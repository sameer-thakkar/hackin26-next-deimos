import { receiveCategories, receiveCategoryMap } from 'Actions/category';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';
import { receiveProducts } from 'Actions/product';

export const fetchCategoryFeed = ({ categoryId, depth = 1, lang = 'en' }) => (
	dispatch,
	getState,
) => {
	const langParam = lang ? `&language=${lang}` : '';
	const depthParam = depth ? `&depth=${depth}` : '';
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = currencyCode ? `&currency=${currencyCode}` : '';
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/feed/category/get/${categoryId}?${langParam}${depthParam}${currencyParam}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			// NOTE: its important that category-map goes after products & categories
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
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const fetchCityFeed = ({ cityCode, depth = 1, lang = 'en' }) => (
	dispatch,
	getState,
) => {
	const langParam = lang ? `&language=${lang}` : '';
	const depthParam = depth ? `&depth=${depth}` : '';
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = currencyCode ? `&currency=${currencyCode}` : '';
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/feed/city/get/${cityCode}?${langParam}${depthParam}${currencyParam}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();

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
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
