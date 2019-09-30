/* eslint-disable max-len */
import {
	receiveReviewsByCategoryId,
	receiveReviewsByTgid,
	requestReviews,
} from 'Actions/review';
import { decrementAPICount } from 'Actions/apiCount';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Utils/notify';

export const FILTER_TYPE = {
	TOP: 'TOP',
	POSITIVE: 'POSITIVE',
	NEUTRAL: 'NEUTRAL',
	NEGATIVE: 'NEGATIVE',
};

export const fetchReviewsByTgid = ({ tgId, limit = 20, filterType = '' }) => (
	dispatch,
	getState,
) => {
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/review/tour-group/id/${tgId}?sort-type=CHRONOLOGICAL&sort-order=DESC&limit=${limit}&filter-type=${filterType}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();

	dispatch(requestReviews({ tgId, filterType }));

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveReviewsByTgid({ tgId, filterType, reviews: json, url }),
			);
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};

export const fetchReviewsByCategoryId = ({
	categoryId,
	limit = 20,
	filterType = '',
}) => (dispatch, getState) => {
	const params = `?sort-type=CHRONOLOGICAL&sort-order=DESC&limit=${limit}&filter-type=${filterType}`;
	const url = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/review/category/id/${categoryId}${params}`;
	if (!StateUtils.shouldFetch(getState(), url, 10)) return Promise.resolve();

	dispatch(requestReviews({ categoryId, filterType }));

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveReviewsByCategoryId({
					categoryId,
					filterType,
					reviews: json,
					url,
				}),
			);
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
