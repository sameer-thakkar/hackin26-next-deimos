import { ActionTypes } from 'Actions/actions';

import { PAGE_TYPE } from 'Constants/constants';

export const page = (
	state = { currentPage: PAGE_TYPE.HOME, pageLoaderCount: 0 },
	action: any,
) => {
	switch (action.type) {
		case ActionTypes.CHANGE_PAGE: {
			const currentPage = state?.currentPage;
			if (currentPage === action.newPage) {
				return state;
			}
			return {
				...state,
				currentPage: action.newPage,
				prevPage: currentPage,
			};
		}
		case ActionTypes.SHOW_PAGE_LOADER: {
			return {
				...state,
				pageLoaderCount: state.pageLoaderCount + 1,
			};
		}
		case ActionTypes.HIDE_PAGE_LOADER: {
			if (state.pageLoaderCount === 0) return state;
			return {
				...state,
				pageLoaderCount: state.pageLoaderCount - 1,
			};
		}
		default:
			return state;
	}
};
