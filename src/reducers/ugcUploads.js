import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const ugcUploads = (
	state = new Map({ byCategoryId: new Map() }),
	action,
) => {
	switch (action.type) {
		case ActionTypes.SET_UGC_UPLOADS_BY_CATEGORY: {
			const { categoryId, userIdToUploadsMap } = action;
			return state.setIn(
				['byCategoryId', categoryId],
				userIdToUploadsMap,
			);
		}
		case ActionTypes.SET_UGC_UPLOADS_BY_TOUR_GROUP: {
			const { tourGroupId, userIdToUploadsMap } = action;
			return state.setIn(
				['byTourGroupId', tourGroupId],
				userIdToUploadsMap,
			);
		}
		default:
			return state;
	}
};
