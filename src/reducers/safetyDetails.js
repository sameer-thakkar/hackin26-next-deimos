import { ActionTypes } from 'Actions/actions';

const initialState = {
	isSafetyDetailsModalOpen: false,
	bannerType: null,
};

export const safetyDetails = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.OPEN_SAFETY_DETAILS_MODAL: {
			const { bannerType } = action;
			return {
			    ...state,
			    'isSafetyDetailsModalOpen': true,
				bannerType
			};
		}
		case ActionTypes.CLOSE_SAFETY_DETAILS_MODAL: {
			return {
			    ...state,
			    'isSafetyDetailsModalOpen': false
			};
		}
		default:
			return state;
	}
};
