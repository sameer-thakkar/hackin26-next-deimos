import { ActionTypes } from 'Actions/actions';

export const setThunkErrorByCategory = (errorCategory, error) => ({
	errorCategory,
	error,
	type: ActionTypes.SET_THUNK_ERROR,
});

export const clearThunkErrorByCategory = errorCategory => ({
	errorCategory,
	type: ActionTypes.CLEAR_THUNK_ERROR,
});
