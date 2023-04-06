import React from 'react';
import cookie from 'nookies';

import ProfilePageMobile from 'Containers/mobile/profilePage';

import PlatformUtils from 'Utils/platformUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';

import { fetchUserDetails } from 'Thunks/user';
import { changePage } from 'Actions/page';

import { PAGE_TYPE, PROFILE_PAGE_TAB } from 'Constants/constants';

const ProfilePageElements = (props: any) => {
	return PlatformUtils.isDesktop() ? null : <ProfilePageMobile {...props} />;
};

ProfilePageElements.getInitialProps = async (ctx: any) => {
	const { store, query, req, pathname, asPath, res } = ctx;
	const { lang } = query;
	if (PlatformUtils.isDesktop()) {
		return redirectTo(
			res,
			`${lang ? `/${lang}` : ''}/profile/${PROFILE_PAGE_TAB.BOOKING}`,
		);
	}
	const cookies = req ? cookie.get(ctx) : cookie.get();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	await store.dispatch(changePage(PAGE_TYPE.ACCOUNT));
	// @ts-expect-error TS(2345): Argument of type '{ req: any; cookies: { [key: str... Remove this comment to see the full error message
	await store.dispatch(fetchUserDetails({ req, cookies: cookies }));
	const getTitle = () => 'Headout: Profile Page';
	/* eslint-disable max-len */
	const getMetaDescription = () =>
		'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
	/* eslint-enable max-len */
	const getCanonicalUrl = () => `${getBaseUrl()}/profile`;
	const isNoIndex = () => true;

	return {
		location,
		params: query,
		helmetFunctions: {
			// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
			title: getTitle({ store }),
			// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
			canonicalUrl: getCanonicalUrl({ params: query }),
			// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
			metaDescription: getMetaDescription({ store }),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

export default ProfilePageElements;
