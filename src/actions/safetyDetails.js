import { ActionTypes } from 'Actions/actions';

export const openSafetyDetailsModal = bannerType => ({
	type: ActionTypes.OPEN_SAFETY_DETAILS_MODAL,
	bannerType,
});

export const closeSafetyDetailsModal = () => ({
	type: ActionTypes.CLOSE_SAFETY_DETAILS_MODAL,
});
