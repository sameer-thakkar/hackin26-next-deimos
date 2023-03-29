import groupBy from 'lodash.groupby';

import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	setUGCUploadsByCategory,
	setUGCUploadsByTourGroup,
} from 'Actions/ugcUploads';

export const fetchUGCUploadsByCategory =
	({ categoryId, params }) =>
	(dispatch, getState) => {
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/ugc/category/${categoryId}?${params}`;

		dispatch(incrementAPICount()); // Note sure if this is needed

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				let userIdToUploadsMap = {};
				Object.keys(json).forEach(userId => {
					const uploadsList = json[userId];
					const immutableUploadsList = uploadsList.map(x => x);
					userIdToUploadsMap = {
						...userIdToUploadsMap,
						[userId]: immutableUploadsList,
					};
				});
				dispatch(
					setUGCUploadsByCategory(categoryId, userIdToUploadsMap),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchUGCUploadsByProduct =
	({ tourGroupId }) =>
	(dispatch, getState) => {
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/ugc/tour-group/${tourGroupId}`;

		dispatch(incrementAPICount()); // Note sure if this is needed

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				const allUploads = json.items;
				const userIdToUploadsMap = groupBy(
					allUploads.map(x => x),
					'uploaderId',
				);
				// TODO: Order this shit
				dispatch(
					setUGCUploadsByTourGroup(tourGroupId, userIdToUploadsMap),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
