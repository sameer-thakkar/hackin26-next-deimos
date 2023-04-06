import { setGTMData } from 'Actions/gtm';

export const setGTMExperimentData = (data: any) => (dispatch: any) => {
	dispatch(setGTMData(data));
};
