import { ActionTypes } from 'Actions/actions';

export const setSafetyBannerCopy = safetyBanner => ({
	type: ActionTypes.SET_SAFETY_BANNER_COPY,
	payload: safetyBanner,
});
