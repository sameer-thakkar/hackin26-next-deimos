import { ISendbirdWebUser } from '@headout/aqua';

import { ActionTypes } from 'Actions/actions';

export interface ISendbirdUser extends ISendbirdWebUser {}

export type TSendbirdUserContextSlice = ISendbirdUser | null;

interface ISendbirdState {
	isFluffyActive: boolean;
	isSendbirdOverlayOpen: boolean;
	isReviewSheetShownInCurrentSession: boolean;
	hasUserInteractedWithChatScreen: boolean;
	enableDesktopOverlayExitAnimation: boolean;
	sendbirdUserContextSlice: TSendbirdUserContextSlice;
}

interface ISetFluffyActiveAction {
	type: typeof ActionTypes.SET_IS_FLUFFY_ACTIVE;
	payload: Partial<ISendbirdState>;
}

interface ISetSendbirdOverlayActiveAction {
	type: typeof ActionTypes.SET_SENDBIRD_OVERLAY_ACTIVE;
	payload: Partial<ISendbirdState>;
}

interface ISetSendbirdUserContextSliceAction {
	type: typeof ActionTypes.SET_SENDBIRD_USER_CONTEXT;
	payload: Partial<ISendbirdState>;
}

interface ISetIsReviewSheetShownInCurrentSession {
	type: typeof ActionTypes.SET_SENDBIRD_REVIEW_SHEET_STATE;
	payload: Partial<ISendbirdState>;
}

interface ISetHasUserInteractedWithChatScreen {
	type: typeof ActionTypes.SET_SENDBIRD_USER_INTERACTED_WITH_CHAT;
	payload: Partial<ISendbirdState>;
}

interface ISetSendbirdEnableDesktopOverlayExitAnimation {
	type: typeof ActionTypes.SET_SENDBIRD_EXIT_ANIMATION;
	payload: Partial<ISendbirdState>;
}

type TSendbirdAction =
	| ISetSendbirdOverlayActiveAction
	| ISetFluffyActiveAction
	| ISetSendbirdUserContextSliceAction
	| ISetIsReviewSheetShownInCurrentSession
	| ISetHasUserInteractedWithChatScreen
	| ISetSendbirdEnableDesktopOverlayExitAnimation;

const sendbirdStateInitialState: ISendbirdState = {
	isFluffyActive: false,
	isSendbirdOverlayOpen: false,
	isReviewSheetShownInCurrentSession: false,
	hasUserInteractedWithChatScreen: false,
	enableDesktopOverlayExitAnimation: false,
	sendbirdUserContextSlice: null,
};

/**
 * Sendbird Reducer
 */
export const sendbirdReducer = (
	state: ISendbirdState = sendbirdStateInitialState,
	action: TSendbirdAction,
) => {
	switch (action.type) {
		case ActionTypes.SET_SENDBIRD_OVERLAY_ACTIVE: {
			const { isSendbirdOverlayOpen } = action.payload;
			return {
				...state,
				isSendbirdOverlayOpen,
			};
		}
		case ActionTypes.SET_IS_FLUFFY_ACTIVE: {
			const { isFluffyActive } = action.payload;
			return {
				...state,
				isFluffyActive,
			};
		}
		case ActionTypes.SET_SENDBIRD_USER_CONTEXT: {
			const { sendbirdUserContextSlice } = action.payload;
			return {
				...state,
				sendbirdUserContextSlice,
			};
		}
		case ActionTypes.SET_SENDBIRD_REVIEW_SHEET_STATE: {
			const { isReviewSheetShownInCurrentSession } = action.payload;
			return {
				...state,
				isReviewSheetShownInCurrentSession,
			};
		}
		case ActionTypes.SET_SENDBIRD_USER_INTERACTED_WITH_CHAT: {
			const { hasUserInteractedWithChatScreen } = action.payload;
			return {
				...state,
				hasUserInteractedWithChatScreen,
			};
		}
		case ActionTypes.SET_SENDBIRD_EXIT_ANIMATION: {
			const { enableDesktopOverlayExitAnimation } = action.payload;
			return {
				...state,
				enableDesktopOverlayExitAnimation,
			};
		}
		default:
			return state;
	}
};
