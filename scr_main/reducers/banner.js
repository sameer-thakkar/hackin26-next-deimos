import { fromJS, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const banners = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_BANNERS: {
			const { cityCode, params } = action;
			return state.mergeIn(
				[cityCode, params],
				new Map({ isFetching: true }),
			);
		}
		case ActionTypes.RECEIVE_BANNERS: {
			const { cityCode, params, bannersList } = action;
			return state.setIn(
				[cityCode, params],
				fromJS({ bannersList, isFetching: false }),
			);
		}
		default:
			return state;
	}
};
