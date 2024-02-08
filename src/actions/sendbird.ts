import { TSendbirdUserContextSlice } from 'Reducers/sendbird';

import { ActionTypes } from './actions';

export const setSendbirdOverlayState = (isSendbirdOverlayOpen: boolean) => {
	return {
		payload: { isSendbirdOverlayOpen },
		type: ActionTypes.SET_SENDBIRD_OVERLAY_ACTIVE,
	};
};

export const setIsFluffyActive = (isFluffyActive: boolean) => {
	return {
		payload: { isFluffyActive },
		type: ActionTypes.SET_IS_FLUFFY_ACTIVE,
	};
};

export const setSendbirdUserContext = (
	sendbirdUserContextSlice: TSendbirdUserContextSlice,
) => {
	return {
		payload: { sendbirdUserContextSlice },
		type: ActionTypes.SET_SENDBIRD_USER_CONTEXT,
	};
};

export const setIsSendbirdReviewShownInCurrentSession = (
	isReviewSheetShownInCurrentSession: boolean,
) => {
	return {
		payload: { isReviewSheetShownInCurrentSession },
		type: ActionTypes.SET_SENDBIRD_REVIEW_SHEET_STATE,
	};
};

export const setHasUserInteractedWithChatScreen = (
	hasUserInteractedWithChatScreen: boolean,
) => {
	return {
		payload: { hasUserInteractedWithChatScreen },
		type: ActionTypes.SET_SENDBIRD_USER_INTERACTED_WITH_CHAT,
	};
};

export const setEnableSendbirdDesktopOverlayExitAnimation = (
	enableDesktopExitAnimation: boolean,
) => {
	return {
		payload: {
			enableDesktopOverlayExitAnimation: enableDesktopExitAnimation,
		},
		type: ActionTypes.SET_SENDBIRD_EXIT_ANIMATION,
	};
};
