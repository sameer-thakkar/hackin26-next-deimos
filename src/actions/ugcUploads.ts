import { ActionTypes } from 'Actions/actions';

export const setUGCUploadsByCategory = (
	categoryId: any,
	userIdToUploadsMap: any,
) => ({
	categoryId,
	userIdToUploadsMap,
	type: ActionTypes.SET_UGC_UPLOADS_BY_CATEGORY,
});
export const setUGCUploadsByTourGroup = (
	tourGroupId: any,
	userIdToUploadsMap: any,
) => ({
	tourGroupId,
	userIdToUploadsMap,
	type: ActionTypes.SET_UGC_UPLOADS_BY_TOUR_GROUP,
});
