import { ActionTypes } from 'Actions/actions';

export const setGTMData = (data: any) => ({
    data,
    type: ActionTypes.SET_GTM_DATA
});
