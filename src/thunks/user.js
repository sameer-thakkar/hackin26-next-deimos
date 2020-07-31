import Cookies from 'nookies';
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
import { COOKIE, CUSTOM_HEADER, LOGIN_TYPE, TIME } from 'Constants/constants';
import { getApiBaseUrl, getBaseUrl } from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import StateUtils from 'Utils/stateUtils';
import { notify } from 'Components/common/notify';
import fetch from 'Utils/fetchWrapper';
import {
	getDeleteRequest,
	getPostRequest,
	getPutRequest,
} from 'Utils/fetchUtils';
import { fetchUserWishlists } from './wishlist';
import { ProfileType } from 'Models/user';
import StringUtils from 'Utils/stringUtils';
import { identifyUser, sendUserVariablesToDataLayer } from 'Utils/analytics';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

const setUserProfileTypeCookie = ({ userProfileType, context = {} }) => {
	if (userProfileType === ProfileType.AFFILIATE) {
		Cookies.set(context, COOKIE.USER_PROFILE_TYPE, ProfileType.AFFILIATE, {
			httpOnly: false,
			maxAge: 1 * TIME.SECONDS_IN_YEARS,
			path: '/',
			secure: true,
		});
	} else {
		Cookies.set(context, COOKIE.USER_PROFILE_TYPE, ProfileType.CUSTOMER, {
			httpOnly: false,
			maxAge: 1 * TIME.SECONDS_IN_YEARS,
			path: '/',
			secure: true,
		});
	}
};

const setIsSignedInCookie = ({ isSignedIn, context = {} }) => {
	Cookies.set(context, COOKIE.IS_SIGNED_IN, isSignedIn, {
		httpOnly: false,
		maxAge: 1 * TIME.SECONDS_IN_YEARS,
		path: '/',
		secure: true,
	});
};

export const fetchUserDetails = ({ req, onSuccess }) => (
	dispatch,
	getState,
) => {
	const allCookies = Cookies.get();
	const isSignedInCookie = allCookies[COOKIE.IS_SIGNED_IN];
	if (!isSignedInCookie) return Promise.resolve();
	const state = getState();
	const currencyCode = StateUtils.getCurrentCurrency(state);
	const currencyParam = currencyCode ? `?base-currency=${currencyCode}` : '';
	dispatch(requestUserDetails(currencyCode));
	const url = `${getApiBaseUrl()}/api/v2/account/get/customer-details${currencyParam}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};
	return fetch(url, options)
		.then(response => response.json())
		.then(json => {
			setUserProfileTypeCookie({
				userProfileType: json.userProfileType,
			});
			if (json.customerId) {
				dispatch(receiveUserDetails({ json }));
			}
			identifyUser({ email: json.email, attributes: json });
			sendUserVariablesToDataLayer(json);
			if (onSuccess) onSuccess();
			return json;
		})
		.then(json => {
			if (json.customerId) {
				dispatch(fetchUserWishlists(json.customerId));
			}
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const authenticateAffiliate = ({ creds }) => dispatch => {
	dispatch(requestAffiliateDetails());
	dispatch(incrementAPICount());
	return fetch(
		`${getApiBaseUrl()}/api/v2/account/auth/email`,
		getPostRequest(creds),
	)
		.then(response => response.json())
		.then(json => {
			if (json.customerId) {
				dispatch(decrementAPICount());
				setUserProfileTypeCookie({
					userProfileType: json.userProfileType,
				});
				setIsSignedInCookie({ isSignedIn: true });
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
	const url = `${getApiBaseUrl()}/api/v2/account/auth/${loginType}-access-token`;
	fetch(url, request)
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
			dispatch(receiveUserDetails({ json }));
			setIsSignedInCookie({ isSignedIn: true });
			setUserProfileTypeCookie({
				userProfileType: json.userProfileType,
			});
			setIsSignedInCookie({ isSignedIn: true, cookies });
			dispatch(receiveUserDetails({ json }));
			sendUserVariablesToDataLayer(json);
			identifyUser({ email: json.email, attributes: json });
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
			dispatch(setAPIServerAPIStatus(url, err.status));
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
	const url = `${getApiBaseUrl()}/api/v2/account/updateProfile`;
	return fetch(url, getPostRequest(body))
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveUserDetails({ json }));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(setAPIServerAPIStatus(url, err.status));
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};

export const resetAffiliatePassword = body => dispatch => {
	dispatch(requestAffiliateResetPassword());
	dispatch(incrementAPICount());
	const url = `${getApiBaseUrl()}/api/v2/account/reset`;
	return fetch(url, getPutRequest(body))
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveAffiliateResetPasswordDetails(json));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(setAPIServerAPIStatus(url, err.status));
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};

export const signOut = () => (dispatch, getState) => {
	const url = `${getApiBaseUrl()}/api/v2/account/logout`;
	return fetch(url, getDeleteRequest())
		.then(response => response.json())
		.then(json => {
			if (json.success !== true) {
				throw new Error('Logout failed');
			}
			Cookies.set({}, COOKIE.USER_PROFILE_TYPE, '', {
				httpOnly: false,
				maxAge: 1 * TIME.SECONDS_IN_YEARS,
				path: '/',
				secure: true,
			});
			Cookies.set({}, COOKIE.IS_SIGNED_IN, '', {
				httpOnly: false,
				maxAge: 1 * TIME.SECONDS_IN_YEARS,
				path: '/',
				secure: true,
			});
			dispatch(deleteUserDetails());
		})
		.then(() => {
			if (
				StateUtils.getUserProfileType(getState()) ===
				ProfileType.AFFILIATE
			) {
				window.location = getBaseUrl();
			}
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const requestRefundOptOut = (onSuccess, onFailure) => () =>
	fetch(`${getApiBaseUrl()}/api/v3/account/refund-covid19`, getPostRequest())
		.then(() => onSuccess())
		.catch(err => onFailure(err));

export const requestEmailLoginLink = ({
	email,
	redirectUrl,
	host,
	onSuccess,
	onFailure,
}) => () => {
	const postOptions = getPostRequest({ email, redirectUrl });
	const { headers } = postOptions;
	const customHeaders = new Headers(headers);
	customHeaders.append(CUSTOM_HEADER.ORIGIN, `https://${host}`);
	const requestOptions = {
		...postOptions,
		headers: customHeaders,
	};
	return fetch(
		`${getApiBaseUrl()}/api/v3/account/email/send-login-link`,
		requestOptions,
	)
		.then(() => onSuccess())
		.catch(err => {
			onFailure();
			notify.showNetworkError(err);
			LogUtils.error(err);
		});
};
