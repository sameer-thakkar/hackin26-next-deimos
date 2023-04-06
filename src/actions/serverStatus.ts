import { ActionTypes } from 'Actions/actions';

// @ts-expect-error TS(7006): Parameter 'pageUrl' implicitly has an 'any' type.
export const setServerPageStatus = (pageUrl, statusCode, info = '') => ({
    type: ActionTypes.SET_SERVER_PAGE_STATUS,
    pageUrl,
    statusCode,
    info
});

// @ts-expect-error TS(7006): Parameter 'APIUrl' implicitly has an 'any' type.
export const setAPIServerAPIStatus = (APIUrl, statusCode, info = '') => ({
	type: ActionTypes.SET_SERVER_API_STATUS,
	APIUrl,
	statusCode,
	info,
});
