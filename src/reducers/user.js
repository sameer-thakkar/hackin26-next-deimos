import { fromJS } from 'immutable';
import { CUSTOM_DIMENSIONS_KEYS, UserProfileTypes } from 'Constants/constants';
import {
	identifyUser,
	sendVariableToDataLayer,
	trackUserLogout,
} from 'Utils/analytics';
import { formatPrice } from 'Utils/gen';
import { ActionTypes } from 'Actions/actions';

const initialStateReducer = fromJS({
	attributes: {},
	resetAffiliatePassword: {},
});

const onRequestUser = (state, action) =>
	state
		.set('isFetchingUser', true)
		.set('baseCurrencyCode', action.currencyCode);

const setSandboxID = (state, { hsid }) => state.set('hsid', hsid);

const updateUserAttributes = (state, action) => {
	const mergedAttributes = state
		.get('attributes')
		.merge(fromJS(action.attributes));
	identifyUser({ attributes: mergedAttributes.toJS() });
	return state.set('attributes', mergedAttributes);
};

const changeUserProfileType = (state, action) => {
	const { userProfileType } = action;
	return state.set('profileType', userProfileType);
};

const onReceiveUser = (state, action) => {
	const { user, lastUpdatedAt } = action;
	const userProfile = user.get('userProfileType');
	if (userProfile !== UserProfileTypes.ANONYMOUS) {
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.SIGNED_IN,
			value: true,
		});
	}
	if (user) {
		const userWalletPrice = formatPrice(
			user.get('walletCredits'),
			user.get('walletCurrency'),
		);
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.USER_WALLET_CREDITS,
			value: userWalletPrice,
		});
	}
	return state
		.set('user', user)
		.set('profileType', user.get('userProfileType'))
		.set('lastUpdatedAt', lastUpdatedAt)
		.set('isFetchingUser', false);
};

const onLoginFailure = state => state.set('isFetchingUser', false);

const onReceiveAffiliateResetPassword = (state, action) => {
	const { resetAffiliatePassword } = action;
	return state.set('resetAffiliatePassword', resetAffiliatePassword);
};

const onDeleteUser = () => {
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.SIGNED_IN,
		value: false,
	});
	trackUserLogout();
	return initialStateReducer;
};

const openLoginModal = state => state.set('isLoginModalOpen', true);

const closeLoginModal = state => state.set('isLoginModalOpen', false);

export const userStore = (state = initialStateReducer, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_AFFILIATE_DETAILS: {
			return state;
		}
		case ActionTypes.CHANGE_PROFILE_TYPE: {
			return changeUserProfileType(state, action);
		}
		case ActionTypes.UPDATE_USER_ATTRIBUTES: {
			return updateUserAttributes(state, action);
		}
		case ActionTypes.REQUEST_USER_DETAILS: {
			return onRequestUser(state, action);
		}
		case ActionTypes.RECEIVE_USER_DETAILS: {
			return onReceiveUser(state, action);
		}
		case ActionTypes.DELETE_USER_DETAILS: {
			return onDeleteUser();
		}
		case ActionTypes.HANDLE_LOGIN_FALURE: {
			return onLoginFailure(state);
		}
		case ActionTypes.REQUEST_AFFILIATE_RESET_PASSWORD: {
			return initialStateReducer;
		}
		case ActionTypes.RECEIVE_AFFILIATE_RESET_PASSWORD_DETAILS: {
			return onReceiveAffiliateResetPassword(state, action);
		}
		case ActionTypes.OPEN_LOGIN_MODAL: {
			return openLoginModal(state);
		}
		case ActionTypes.CLOSE_LOGIN_MODAL: {
			return closeLoginModal(state);
		}
		case ActionTypes.SET_SANDBOX_ID: {
			return setSandboxID(state, action);
		}
		default:
			return state;
	}
};
