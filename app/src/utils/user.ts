import cookies from 'nookies';

import { COOKIE, TIME, UserProfileTypes } from 'Constants/constants';

export const setIsSignedInCookie = ({
	isSignedIn,
	context = {},
}: {
	isSignedIn: boolean;
	context?: Object;
}) => {
	cookies.set(context, COOKIE.IS_SIGNED_IN, String(isSignedIn), {
		httpOnly: false,
		maxAge: 1 * TIME.SECONDS_IN_MONTH,
		path: '/',
		secure: true,
	});
};

export const setUserProfileTypeCookie = ({
	userProfileType,
	context = {},
}: {
	userProfileType: string;
	context?: Object;
}) => {
	if (userProfileType === UserProfileTypes.DISTRIBUTION_PARTNER) {
		cookies.set(
			context,
			COOKIE.USER_PROFILE_TYPE,
			UserProfileTypes.DISTRIBUTION_PARTNER,
			{
				httpOnly: false,
				maxAge: 1 * TIME.SECONDS_IN_MONTH,
				path: '/',
				secure: true,
			},
		);
	} else {
		cookies.set(
			context,
			COOKIE.USER_PROFILE_TYPE,
			UserProfileTypes.CUSTOMER,
			{
				httpOnly: false,
				maxAge: 1 * TIME.SECONDS_IN_MONTH,
				path: '/',
				secure: true,
			},
		);
	}
};
