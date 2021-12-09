import { ActionTypes } from 'Actions/actions';

export const ugcUploads = (state = { byCategoryId: {} }, action) => {
	switch (action.type) {
		case ActionTypes.SET_UGC_UPLOADS_BY_CATEGORY: {
			const { categoryId, userIdToUploadsMap } = action;
			return {
				...state,

				byCategoryId: {
					...state['byCategoryId'],
					[categoryId]: userIdToUploadsMap,
				},
			};
		}
		case ActionTypes.SET_UGC_UPLOADS_BY_TOUR_GROUP: {
			const { tourGroupId, userIdToUploadsMap } = action;
			return {
				...state,
				byTourGroupId: {
					...state['byTourGroupId'],
					[tourGroupId]: userIdToUploadsMap,
				},
			};
		}
		default:
			return state;
	}
};
