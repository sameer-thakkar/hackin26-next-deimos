import { fromJS } from 'immutable';
import { receiveCategories, requestCategories } from '../actions/category';
import { fetchProductList } from './productList';
import fetch from '../utils/fetchWrapper';
import LogUtils from '../utils/logUtils';
import StateUtils from '../utils/stateUtils';
import UrlUtils from '../utils/urlUtils';
// import { notify } from '../utils/notify';

export const fetchSuperCategoriesAll = ({ lang = 'en' }) => (
	dispatch,
	getState,
) => {
	const langParam = lang ? `&language=${lang}` : '';
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/category/top/list?fetch-long-form=false${langParam}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();
	dispatch(requestCategories());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveCategories({ categories: json, statusKey: 'all', url }),
			);
		})
		.catch(err => {
			LogUtils.error(err);
			// // notify.showNetworkError(err);
		});
};

export const fetchCategoriesByCityCodeWithDepth = ({
	cityCode,
	depth = 0,
	lang = 'en',
}) => (dispatch, getState) => {
	const langParam = lang ? `&language=${lang}` : '';
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/category/top/list-by/city/${cityCode}?depth=${depth}${langParam}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();
	dispatch(requestCategories({ cityCodes: [cityCode] }));

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveCategories({
					categories: json,
					statusKey: `${cityCode}:${depth}`,
					url,
				}),
			);
		})
		.catch(err => {
			LogUtils.error(err);
			//// notify.showNetworkError(err);
		});
};

export const fetchCategoriesByIdWithDepth = ({
	categoryId,
	depth = 0,
	lang = 'en',
}) => (dispatch, getState) => {
	const langParam = lang ? `&language=${lang}` : '';
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/category/get/${categoryId}?depth=${depth}${langParam}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();
	dispatch(requestCategories());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveCategories({
					categories: json,
					statusKey: `${categoryId}:${depth}`,
					url,
				}),
			);
			return json;
		})
		.catch(err => {
			LogUtils.error(err);
			// notify.showNetworkError(err);
		});
};

export const fetchCategoryAndCategoriesByCityCodeWithDepth = ({
	categoryId,
	depth = 0,
	lang = 'en',
}) => dispatch => {
	dispatch(fetchCategoriesByIdWithDepth({ categoryId, depth, lang })).then(
		json => {
			const categories = fromJS(json);
			if (categories.size > 0) {
				dispatch(
					fetchCategoriesByCityCodeWithDepth({
						cityCode: categories.get(0).get('cityCode'),
						depth,
						lang,
					}),
				);
			}
		},
	);
};

export const fetchCategoryAndProductsByCategoryId = ({
	categoryId,
	queryParams,
	lang = 'en',
}) => dispatch =>
	dispatch(fetchCategoriesByIdWithDepth({ categoryId, depth: 0, lang })).then(
		json => {
			const categories = fromJS(json);
			if (categories.size > 0) {
				const category = categories.get(0);
				const { cityCode } = category;
				return dispatch(
					fetchProductList({ cityCode, params: queryParams, lang }),
				);
			}
			return Promise.resolve();
		},
	);
