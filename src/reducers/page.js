import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const page = (
	state = new Map({ currentPage: 'NON_CITY_FEED' }),
	action,
) => {
	switch (action.type) {
		case ActionTypes.CHANGE_PAGE: {
			const currentPage = state.get('currentPage');
			if (currentPage === action.newPage) {
				return state;
			}
			return state
				.set('currentPage', action.newPage)
				.set('prevPage', currentPage);
		}
		default:
			return state;
	}
};
