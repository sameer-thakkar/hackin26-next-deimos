import { ActionTypes } from 'Actions/actions';

export const setServerPageStatus = (pageUrl, statusCode, info = '') => ({
	type: ActionTypes.SET_SERVER_PAGE_STATUS,
	pageUrl,
	statusCode,
	info,
});

export const setAPIServerAPIStatus = (APIUrl, statusCode, info = '') => ({
	type: ActionTypes.SET_SERVER_API_STATUS,
	APIUrl,
	statusCode,
	info,
});
