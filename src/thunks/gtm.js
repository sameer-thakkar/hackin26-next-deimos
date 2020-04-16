import { setGTMData } from 'Actions/gtm';

export const setGTMExperimentData = data => dispatch => {
	dispatch(setGTMData(data));
};
