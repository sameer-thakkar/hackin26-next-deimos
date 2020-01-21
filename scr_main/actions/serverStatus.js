import { ActionTypes } from './actions';

export const setServerStatus = (pageUrl, statusCode, info = '') => ({
	type: ActionTypes.SET_SERVER_STATUS,
	pageUrl,
	statusCode,
	info,
});
