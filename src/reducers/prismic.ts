import { ActionTypes } from 'Actions/actions';
import { PRISMIC_CUSTOM_TYPES } from 'Constants/constants';

export const prismicStore = (
	state = {
		[PRISMIC_CUSTOM_TYPES.SAFETY_BANNER]: { safetyBannerOptions: [] },
	},
	action,
) => {
	switch (action.type) {
		case ActionTypes.SET_SAFETY_BANNER_COPY: {
			return {
				...state,
				[PRISMIC_CUSTOM_TYPES.SAFETY_BANNER]: {
					...action.payload,
					isFetched: true,
				},
			};
		}
		default:
			return state;
	}
};
