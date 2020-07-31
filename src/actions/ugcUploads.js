import { ActionTypes } from 'Actions/actions';

export const setUGCUploadsByCategory = (categoryId, userIdToUploadsMap) => ({
	categoryId,
	userIdToUploadsMap,
	type: ActionTypes.SET_UGC_UPLOADS_BY_CATEGORY,
});
export const setUGCUploadsByTourGroup = (tourGroupId, userIdToUploadsMap) => ({
	tourGroupId,
	userIdToUploadsMap,
	type: ActionTypes.SET_UGC_UPLOADS_BY_TOUR_GROUP,
});
