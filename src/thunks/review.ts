import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveReviewsByCategoryId,
	receiveReviewsByTgid,
	requestReviews,
} from 'Actions/review';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchReviewsByTgid =
	// @ts-expect-error TS(7031): Binding element 'tgId' implicitly has an 'any' typ... Remove this comment to see the full error message


		({ tgId, lang = 'en', limit = 20 }) =>
		(dispatch: any, getState: any) => {
			const state = getState();
			const url = `${getApiCDNBaseUrl({
				state,
			})}/api/v2/review/tour-group/id/${tgId}?language=${lang.toUpperCase()}&limit=${limit}&filter-type=TOP`;
			if (!shouldFetch(state, url, 10)) return Promise.resolve();

			dispatch(requestReviews({ tgId }));

			return fetch(url)
				.then(response => response.json())
				.then(json =>
					dispatch(
						// @ts-expect-error TS(2345): Argument of type '{ tgId: any; reviews: any; url: ... Remove this comment to see the full error message
						receiveReviewsByTgid({ tgId, reviews: json, url }),
					),
				)
				.catch(err => {
					dispatch(setAPIServerAPIStatus(url, err.status));
					error(err);
					notify.showNetworkError(err);
					dispatch(decrementAPICount());
				});
		};

export const fetchReviewsByCategoryId =
	// @ts-expect-error TS(7031): Binding element 'categoryId' implicitly has an 'an... Remove this comment to see the full error message


		({ categoryId, limit = 20, filterType = '' }) =>
		(dispatch: any, getState: any) => {
			const params = `?limit=${limit}`;
			const url = `${getApiCDNBaseUrl({
				state: getState(),
			})}/api/v2/review/category/id/${categoryId}${params}`;
			if (!shouldFetch(getState(), url, 10)) return Promise.resolve();

			// @ts-expect-error TS(2345): Argument of type '{ categoryId: any; filterType: s... Remove this comment to see the full error message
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
					error(err);
					notify.showNetworkError(err);
					dispatch(decrementAPICount());
				});
		};
