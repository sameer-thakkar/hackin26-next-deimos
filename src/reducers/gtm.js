import { ActionTypes } from 'Actions/actions';

export const gtm = (state = null, action) => {
	switch (action.type) {
		case ActionTypes.SET_GTM_DATA: {
			const data = action.data;
			return { ...state, ...data };
		}
		default:
			return state;
	}
};
