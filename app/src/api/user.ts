import { getBaseUrl } from 'app/src/utils/url';
import {
	setIsSignedInCookie,
	setUserProfileTypeCookie,
} from 'app/src/utils/user';
import cookies from 'nookies';

import { notify } from 'Components/common/notify';

import { sendUserVariablesToDataLayer, trackEvent } from 'Utils/analytics';
import { isServer } from 'Utils/envUtils';
import { getDeleteRequest, getPostRequest } from 'Utils/fetchUtils';
import { error } from 'Utils/logUtils';

import {
	COOKIE,
	CUSTOM_HEADER,
	TIME,
	UserProfileTypes,
} from 'Constants/constants';

import fetch from '../utils/fetch';

import type { TCurrency } from './currency';

export type TUser = {
	accessToken: string;
	userId: number;
	userProfileType: string;
	email: string;
	name: string;
	imageUrl: string;
	phoneNumber: string;
	customerId: number;
	walletCredits: number;
	walletCurrency: {
		code: string;
		currencyName: string;
		symbol: string;
		localSymbol: string;
		precision: number;
		currency: string;
	};
	affiliateDetails?: {
		markUpEnabled: boolean;
	};
	referralToken: null;
	baseCurrency: {
		code: string;
		currencyName: string;
		symbol: string;
		localSymbol: string;
		precision: number;
		currency: string;
	};
	walletToBaseCurrencyConversionRate: number;
	loginCredsSuccessMessage: null;
	landingUrl: string | null;
	isTravelAssistantEnabled: boolean;
	recommendationClusterId: number;
};

export const fetchUserDetails = ({
	cookies,
	currencyCode,
	onSuccess,
	onRequestFinish,
}: {
	cookies: Record<string, string>;
	currencyCode: TCurrency['code'];
	onSuccess?: () => void;
	onRequestFinish?: () => void;
}) => {
	const isSignedInCookie = cookies[COOKIE.IS_SIGNED_IN];

	if (!isSignedInCookie) {
		onRequestFinish?.();
		return Promise.resolve();
	}
	const currencyParam = currencyCode ? `?base-currency=${currencyCode}` : '';
	const url = `/api/v2/account/get/customer-details${currencyParam}`;
	const options = { headers: cookies };

	const trackFailure = (err: any) =>
		trackEvent({
			eventName: 'Customer Details API Failed',
			...(err?.message && { 'Error Message': err.message }),
		});

	return fetch(url, options)
		.then(response => response.json())
		.then(json => {
			setUserProfileTypeCookie({
				userProfileType: json.userProfileType,
			});

			// identifyUser({ email: json.email, attributes: json });
			sendUserVariablesToDataLayer(json);

			onSuccess?.();
			return json;
		})
		.catch(err => {
			trackFailure(err);
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		})
		.finally(() => {
			onRequestFinish?.();
		});
};

export const signInUser = ({
	loginOption,
	request,
	onSuccess,
	onFailure,
}: {
	loginOption: string;
	request: any;
	onSuccess?: (user: TUser) => void;
	onFailure?: (...args: any) => void;
}) => {
	const url = `/api/v2/account/auth/${loginOption}-access-token`;

	fetch(url, request)
		.then(async response => {
			const responseHeader = response.headers;
			const responseHeaderXHAT = responseHeader.get('X-H-AT');
			if (responseHeaderXHAT !== null) {
				return response.json();
			}
			let {
				error: { message: errorMsg },
			} = await response.json();
			errorMsg = errorMsg || 'Network Error';
			throw new Error(errorMsg);
		})
		.then((json: TUser) => {
			setIsSignedInCookie({ isSignedIn: true });
			setUserProfileTypeCookie({
				userProfileType: json.userProfileType,
			});
			sendUserVariablesToDataLayer(json);
			onSuccess?.(json);
			// TODO: smartlook
			// identifyUser({ emailId: json.email, attributes: json });
			return json;
		})
		.catch(err => {
			error(`Error while signing in the user with ${loginOption}`, err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
			onFailure?.();
		});
};

export const signOut = ({ userProfileType }: { userProfileType: string }) => {
	const url = `/api/v2/account/logout`;
	return fetch(url, getDeleteRequest())
		.then(response => response.json())
		.then((json: { success: boolean }) => {
			if (json.success !== true) {
				throw new Error('Logout failed');
			}
			cookies.set({}, COOKIE.USER_PROFILE_TYPE, '', {
				httpOnly: false,
				maxAge: 1 * TIME.SECONDS_IN_YEARS,
				path: '/',
				secure: true,
			});
			cookies.destroy({}, COOKIE.IS_SIGNED_IN);
		})
		.then(() => {
			if (
				window?.location?.href &&
				userProfileType === UserProfileTypes.DISTRIBUTION_PARTNER
			) {
				window.location.href = getBaseUrl() as string;
			}
		})
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		});
};

export const requestEmailLoginLink = ({
	email,
	redirectUrl,
	language,
	host,
	onSuccess,
	onFailure,
}: {
	email: string;
	redirectUrl: string;
	language: string;
	host: string;
	onSuccess: () => void;
	onFailure: () => void;
}) => {
	const postOptions = getPostRequest({
		email,
		redirectUrl,
		language,
	});
	const { headers } = postOptions;
	const customHeaders = new Headers(headers);
	customHeaders.append(CUSTOM_HEADER.ORIGIN, `https://${host}`);
	const requestOptions = {
		...postOptions,
		headers: customHeaders,
	};
	return fetch(`/api/v3/account/email/send-login-link`, requestOptions)
		.then(() => onSuccess())
		.catch(err => {
			onFailure();
			if (!isServer()) {
				notify.showNetworkError(err);
			}
			error(err);
		});
};
