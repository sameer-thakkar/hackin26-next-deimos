import { fromJS } from 'immutable';
import User from 'Models/user';
import { ActionTypes } from 'Actions/actions';

export const changeUserProfileType = ({ userProfileType }) => ({
	type: ActionTypes.CHANGE_PROFILE_TYPE,
	userProfileType,
});

export const requestAffiliateDetails = () => ({
	type: ActionTypes.REQUEST_AFFILIATE_DETAILS,
});

export const requestUserDetails = currencyCode => ({
	type: ActionTypes.REQUEST_USER_DETAILS,
	currencyCode,
});

export const receiveUserDetails = ({ json }) => ({
	user: new User(fromJS(json)),
	lastUpdatedAt: new Date().getTime(),
	type: ActionTypes.RECEIVE_USER_DETAILS,
});

export const deleteUserDetails = () => ({
	type: ActionTypes.DELETE_USER_DETAILS,
});

export const handleLoginFailure = () => ({
	type: ActionTypes.HANDLE_LOGIN_FALURE,
});

export const updateUserAttributes = attributes => ({
	type: ActionTypes.UPDATE_USER_ATTRIBUTES,
	attributes,
});

export const requestAffiliateResetPassword = () => ({
	type: ActionTypes.REQUEST_AFFILIATE_RESET_PASSWORD,
});

export const receiveAffiliateResetPasswordDetails = json => ({
	resetAffiliatePassword: json,
	type: ActionTypes.RECEIVE_AFFILIATE_RESET_PASSWORD_DETAILS,
});

export const openLoginModal = () => ({
	type: ActionTypes.OPEN_LOGIN_MODAL,
});

export const closeLoginModal = () => ({
	type: ActionTypes.CLOSE_LOGIN_MODAL,
});

export const setSandboxID = ({ hsid }) => ({
	type: ActionTypes.SET_SANDBOX_ID,
	hsid,
});
