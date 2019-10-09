import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	deleteUserDetails,
	handleLoginFailure,
	receiveAffiliateResetPasswordDetails,
	receiveUserDetails,
	requestAffiliateDetails,
	requestAffiliateResetPassword,
	requestUserDetails,
} from 'Actions/user';
import clientCookies from 'js-cookie';
import { COOKIE, LOGIN_TYPE, TIME } from 'Constants/constants';
import UrlUtils from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import { notify } from 'Utils/notify';
import fetch from 'Utils/fetchWrapper';
import { getPostRequest, getPutRequest } from 'Utils/fetchUtils';
import { fetchUserWishlists } from './wishlist';
import { ProfileType } from 'Models/user';
import StringUtils from 'Utils/stringUtils';

const setUserProfileTypeCookie = ({ userProfileType, cookies }) => {
	if (userProfileType === ProfileType.AFFILIATE) {
		clientCookies.set(COOKIE.USER_PROFILE_TYPE, ProfileType.AFFILIATE, {
			httpOnly: false,
			secure: true,
			maxAge: 1 * TIME.SECONDS_IN_YEARS,
			path: '/',
		});
	} else {
		clientCookies.set(COOKIE.USER_PROFILE_TYPE, ProfileType.CUSTOMER, {
			httpOnly: false,
			secure: true,
			maxAge: 1 * TIME.SECONDS_IN_YEARS,
			path: '/',
		});
	}
};

const setIsLoggedInCookie = ({ isLoggedIn, cookies }) => {
	clientCookies.set(COOKIE.IS_LOGGED_IN, isLoggedIn, {
		httpOnly: false,
		secure: true,
		maxAge: 1 * TIME.SECONDS_IN_YEARS,
		path: '/',
	});
};

export const fetchUserDetails = ({ cookies, req }) => (dispatch, getState) => {
	// const isLoggedInCookie = cookies[COOKIE.IS_LOGGED_IN];
	// if (!isLoggedInCookie) return Promise.resolve();
	const state = getState();
	const currencyCode = StateUtils.getCurrentCurrency(state);
	const currencyParam = currencyCode ? `?base-currency=${currencyCode}` : '';
	dispatch(requestUserDetails(currencyCode));
	const url = `${UrlUtils.getApiBaseUrl()}/api/v2/account/get/customer-details${currencyParam}`;
	const options = { headers: { cookie: cookies } };
	console.log("options ka ka ", options);
	return fetch(url, options)
		.then(response => {
			return response.json()
		})
		.then(json => {
			setUserProfileTypeCookie({
				userProfileType: json.userProfileType,
				cookies,
			});
			if (json.customerId) {
				dispatch(receiveUserDetails({ json }));
			}
			Analytics.identifyUser({ email: json.email, attributes: json });
			Analytics.sendUserVariablesToDataLayer(json);
			return json;
		})
		.then(json => {
			if (json.customerId) {
				dispatch(fetchUserWishlists(json.customerId));
			}
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const authenticateAffiliate = ({ creds, cookies }) => dispatch => {
	dispatch(requestAffiliateDetails());
	dispatch(incrementAPICount());

	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/account/auth/email`,
		getPostRequest(creds),
	)
		.then(response => response.json())
		.then(json => {
			if (json.customerId) {
				dispatch(decrementAPICount());
				setUserProfileTypeCookie({
					userProfileType: json.userProfileType,
					cookies,
				});
				setIsLoggedInCookie({ isLoggedIn: true, cookies });
				dispatch(receiveUserDetails({ json }));
				window.location = json.landingUrl || '/';
			} else {
				dispatch(decrementAPICount());
				const errorMsg =
					'Login Failed. Password/Username might be incorrect';
				throw new Error(errorMsg);
			}
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};

const loginFlow = (
	loginType,
	dispatch,
	cookies,
	request,
	successCallback,
	failureCallback,
) => {
	fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/account/auth/${loginType}-access-token`,
		request,
	)
		.then(response => {
			if (response.headers.get('X-H-AT') !== null) {
				return response.json();
			}
			let {
				error: { message: errorMsg },
			} = response.json();
			errorMsg = errorMsg || 'Network Error';
			throw new Error(errorMsg);
		})
		.then(json => {
			setUserProfileTypeCookie({
				userProfileType: json.userProfileType,
				cookies,
			});
			setIsLoggedInCookie({ isLoggedIn: true, cookies });
			dispatch(receiveUserDetails({ json }));
			Analytics.sendUserVariablesToDataLayer(json);
			Analytics.identifyUser({ email: json.email, attributes: json });
			const firstName = StringUtils.getFirstName(json.name);
			notify.show(
				firstName ? `Welcome, ${firstName}!` : 'Sign In Successful',
				'success',
				4000,
			);
			if (successCallback) {
				successCallback();
			}
			return json;
		})
		.then(json => {
			if (json.customerId) {
				dispatch(fetchUserWishlists(json.customerId));
			}
		})
		.catch(err => {
			LogUtils.error(
				`Error while signing in the user with ${loginType}`,
				err,
			);
			notify.showNetworkError(err);
			dispatch(handleLoginFailure());
			if (failureCallback) {
				failureCallback();
			}
		});
};

export const submitFbLoginToken = (
	{ token, cookies },
	successCallback,
	failureCallback,
) => (dispatch, getState) => {
	const request = getPostRequest({
		token,
		app: 'desktop',
		nuc: true,
	});
	const state = getState();
	const currencyCode = StateUtils.getCurrentCurrency(state);
	dispatch(requestUserDetails(currencyCode));
	return loginFlow(
		LOGIN_TYPE.FACEBOOK,
		dispatch,
		cookies,
		request,
		successCallback,
		failureCallback,
	);
};

export const submitGoogleAuthToken = (
	{ token, cookies },
	successCallback,
	failureCallback,
) => (dispatch, getState) => {
	const request = getPostRequest({
		token,
	});
	const state = getState();
	const currencyCode = StateUtils.getCurrentCurrency(state);
	dispatch(requestUserDetails(currencyCode));
	return loginFlow(
		LOGIN_TYPE.GOOGLE,
		dispatch,
		cookies,
		request,
		successCallback,
		failureCallback,
	);
};

export const updateAffiliateDetails = body => dispatch => {
	dispatch(incrementAPICount());

	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/account/updateProfile`,
		getPostRequest(body),
	)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveUserDetails({ json }));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};

export const resetAffiliatePassword = body => dispatch => {
	dispatch(requestAffiliateResetPassword());
	dispatch(incrementAPICount());
	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/account/reset`,
		getPutRequest(body),
	)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveAffiliateResetPasswordDetails(json));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};

export const signOut = ({ cookies }) => (dispatch, getState) => {
	const request = {
		method: 'DELETE',
		body: null,
	};
	const userProfileType = StateUtils.getUserProfileType(getState());
	const domain = StateUtils.getHost(getState()).replace('www.', '');
	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v2/account/logout`, request)
		.then(response => response.json())
		.then(json => {
			if (json.success !== true) {
				throw new Error('Logout failed');
			}
			clientCookies.remove(COOKIE.USER_PROFILE_TYPE, { domain });
			clientCookies.remove(COOKIE.IS_LOGGED_IN, { domain });
			dispatch(deleteUserDetails());
		})
		.then(() => {
			if (userProfileType === ProfileType.AFFILIATE) {
				window.location = UrlUtils.getBaseUrl();
			}
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
