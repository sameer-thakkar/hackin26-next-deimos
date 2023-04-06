import { ActionTypes } from 'Actions/actions';

export const setThunkErrorByCategory = (errorCategory: any, error: any) => ({
	errorCategory,
	error,
	type: ActionTypes.SET_THUNK_ERROR,
});

export const clearThunkErrorByCategory = (errorCategory: any) => ({
	errorCategory,
	type: ActionTypes.CLEAR_THUNK_ERROR,
});
