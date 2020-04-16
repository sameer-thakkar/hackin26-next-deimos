import { List, Map } from 'immutable';
import UGCUpload from 'Models/UGCUpload';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import {
	setUGCUploadsByCategory,
	setUGCUploadsByTourGroup,
} from 'Actions/ugcUploads';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchUGCUploadsByCategory = ({ categoryId, params }) => (
	dispatch,
	getState,
) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/ugc/category/${categoryId}?${params}`;

	dispatch(incrementAPICount()); // Note sure if this is needed

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			let userIdToUploadsMap = new Map();
			Object.keys(json).forEach(userId => {
				const uploadsList = json[userId];
				const immutableUploadsList = new List(
					uploadsList.map(x => new UGCUpload(x)),
				);
				userIdToUploadsMap = userIdToUploadsMap.set(
					userId,
					immutableUploadsList,
				);
			});
			dispatch(setUGCUploadsByCategory(categoryId, userIdToUploadsMap));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};

export const fetchUGCUploadsByProduct = ({ tourGroupId }) => (
	dispatch,
	getState,
) => {
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/ugc/tour-group/${tourGroupId}`;

	dispatch(incrementAPICount()); // Note sure if this is needed

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			const allUploads = new List(json.items);
			const userIdToUploadsMap = allUploads
				.map(x => new UGCUpload(x))
				.groupBy(x => x.get('uploaderId'));
			// TODO: Order this shit
			dispatch(setUGCUploadsByTourGroup(tourGroupId, userIdToUploadsMap));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
