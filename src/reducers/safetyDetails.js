import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

const initialState = new Map({
	isSafetyDetailsModalOpen: false,
	bannerType: null,
});

export const safetyDetails = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.OPEN_SAFETY_DETAILS_MODAL: {
			const { bannerType } = action;
			return state
				.set('isSafetyDetailsModalOpen', true)
				.set('bannerType', bannerType);
		}
		case ActionTypes.CLOSE_SAFETY_DETAILS_MODAL: {
			return state.set('isSafetyDetailsModalOpen', false);
		}
		default:
			return state;
	}
};
