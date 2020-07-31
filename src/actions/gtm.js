import { ActionTypes } from 'Actions/actions';

export const setGTMData = data => ({
	data,
	type: ActionTypes.SET_GTM_DATA,
});
