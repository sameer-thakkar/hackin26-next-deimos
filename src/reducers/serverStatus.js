import { Map, fromJS } from 'immutable';
import EnvUtils from 'Utils/envUtils';
import { ActionTypes } from 'Actions/actions';

const initialState = new Map({
	pageStatus: fromJS({}),
	APIStatus: fromJS({}),
});

export const serverStatus = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.SET_SERVER_PAGE_STATUS: {
			const { pageUrl, statusCode, info } = action;
			if (EnvUtils.isServer()) {
				return state.merge(
					new Map({ pageStatus: { pageUrl, statusCode, info } }),
				);
			}
			return state;
		}
		case ActionTypes.SET_SERVER_API_STATUS: {
			const { APIUrl, statusCode, info } = action;
			if (EnvUtils.isServer()) {
				return state.merge(
					new Map({ APIStatus: { APIUrl, statusCode, info } }),
				);
			}
			return state;
		}
		default:
			return state;
	}
};
