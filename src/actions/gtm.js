import { ActionTypes } from './actions';

export const setGTMData = data => ({
	data,
	type: ActionTypes.SET_GTM_DATA,
});
