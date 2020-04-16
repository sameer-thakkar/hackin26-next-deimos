import {
	receiveReviewsByCategoryId,
	receiveReviewsByTgid,
	requestReviews,
} from 'Actions/review';
import { decrementAPICount } from 'Actions/apiCount';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/core/common/notify';
import { SORT_TYPE } from 'Constants/constants';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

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
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/review/tour-group/id/${tgId}?sort-type=${
		SORT_TYPE.CHRONOLOGICAL
	}&sort-order=DESC&limit=${limit}&filter-type=${filterType}`;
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
			dispatch(setAPIServerAPIStatus(url, err.status));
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
	const params = `?sort-type=${SORT_TYPE.CHRONOLOGICAL}&sort-order=DESC&limit=${limit}&filter-type=${filterType}`;
	const url = `${getApiCDNBaseUrl({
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
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
