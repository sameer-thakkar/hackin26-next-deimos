import { fromJS } from 'immutable';
import User from 'Models/user';

export const ActionTypes = {
	CHANGE_USER_PROFILE_TYPE: 'CHANGE_PROFILE_TYPE',
	REQUEST_AFFILIATE_DETAILS: 'REQUEST_AFFILIATE_DETAILS',
	REQUEST_USER_DETAILS: 'REQUEST_USER_DETAILS',
	RECEIVE_USER_DETAILS: 'RECEIVE_USER_DETAILS',
	DELETE_USER_DETAILS: 'DELETE_USER_DETAILS',
	UPDATE_USER_ATTRIBUTES: 'UPDATE_USER_ATTRIBUTES',
	REQUEST_AFFILIATE_RESET_PASSWORD: 'REQUEST_AFFILIATE_RESET_PASSWORD',
	RECEIVE_AFFILIATE_RESET_PASSWORD_DETAILS:
		'RECEIVE_AFFILIATE_RESET_PASSWORD_DETAILS',
	HANDLE_LOGIN_FALURE: 'HANDLE_LOGIN_FALURE',
};

export const changeUserProfileType = ({ userProfileType }) => ({
	type: ActionTypes.CHANGE_USER_PROFILE_TYPE,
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
	type: ActionTypes.REQUEST_AFFILIATE_DETAILS,
});

export const receiveAffiliateResetPasswordDetails = json => ({
	resetAffiliatePassword: json,
	type: ActionTypes.RECEIVE_AFFILIATE_RESET_PASSWORD_DETAILS,
});
