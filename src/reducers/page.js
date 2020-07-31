import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { PAGE_TYPE } from 'Constants/constants';

export const page = (
	state = new Map({ currentPage: PAGE_TYPE.HOME }),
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
