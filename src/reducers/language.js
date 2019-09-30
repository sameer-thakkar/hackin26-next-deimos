import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import Language from 'Models/language';

export const languageReducer = (
	state = new Map({
		code: 'en',
		isFetching: false,
	}),
	action,
) => {
	switch (action.type) {
		case ActionTypes.CHANGE_LANGUAGE: {
			return state.set('code', action.code);
		}
		case ActionTypes.REQUEST_LANGUAGES: {
			return state.set('isFetching', true);
		}
		case ActionTypes.RECEIVE_LANGUAGES: {
			const { list } = action;
			const languageMap = list
				? list.reduce(
						(result, item) =>
							result.set(item.code, new Language(item)),
						Map(),
				  ) // eslint-disable-line
				: new Map({});
			return state
				.set('isFetching', false)
				.set('languageMap', languageMap);
		}
		default:
			return state;
	}
};
