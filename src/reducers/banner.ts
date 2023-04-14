import { ActionTypes } from 'Actions/actions';

export const banners = (state = {}, action: any) => {
	switch (action.type) {
		case ActionTypes.REQUEST_BANNERS: {
			const { cityCode, params } = action;
			return {
				...state,
				[cityCode]: {
					// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
					...state[cityCode],
					[params]: {
						// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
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
					// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
					...state?.[cityCode],
					[params]: { bannersList, isFetching: false },
				},
			};
		}
		default:
			return state;
	}
};
