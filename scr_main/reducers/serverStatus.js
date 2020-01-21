import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const serverStatus = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.SET_SERVER_STATUS: {
			const { pageUrl, statusCode, info } = action;
			return state.merge(new Map({ pageUrl, statusCode, info }));
		}
		default:
			return state;
	}
};
