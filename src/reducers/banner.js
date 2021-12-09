import { ActionTypes } from 'Actions/actions';

export const banners = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_BANNERS: {
			const { cityCode, params } = action;
			return {
				...state,
				[cityCode]: {
					...state[cityCode],
					[params]: {
						...state?.[cityCode]?.[params],
						isFetching: true,
					},
				},
			};
		}
		case ActionTypes.RECEIVE_BANNERS: {
			const { cityCode, params, bannersList } = action;
			return {
				...state,

				[cityCode]: {
					...state?.[cityCode],
					[params]: { bannersList, isFetching: false },
				},
			};
		}
		default:
			return state;
	}
};
