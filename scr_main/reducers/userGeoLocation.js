import { ActionTypes } from 'Actions/actions';

const initialState = {
	userCountryCode: null,
	isFetching: null,
};

export const userGeoLocation = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_USER_GEO_LOCATION: {
			return state.set('isFetching', true);
		}
		case ActionTypes.RECEIVE_USER_GEO_LOCATION: {
			const {
				payload: { userCountryCode },
			} = action;
			return state
				.set('userCountryCode', userCountryCode)
				.set('isFetching', false);
		}
		default:
			return state;
	}
};
