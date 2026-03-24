import React from 'react';
import Router from 'next/router';
import cookie from 'nookies';

import ProfilePageDesktop from 'Containers/desktop/profilePage';

import PlatformUtils from 'Utils/platformUtils';
import {
	getBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';

import { fetchOrderList } from 'Thunks/order';
import { fetchUserDetails } from 'Thunks/user';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

type Props = {
	params?: any;
};

const ProfileTypePageElements = (props: Props) => {
	const { profileTypePage } = props.params;

	// Redirect removed tabs (booking/credits) to home or show error
	if (profileTypePage === 'booking' || profileTypePage === 'credits') {
		if (typeof window !== 'undefined') {
			Router.replace('/');
		}
		return null;
	}

	return <ProfilePageDesktop {...props} />;
};

ProfileTypePageElements.getInitialProps = async (ctx: any) => {
	const { store, query, req, pathname, asPath } = ctx;
	const { profileTypePage } = query;
	const cookies = req ? cookie.get(ctx) : cookie.get();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const getTitle = () => 'Headout: Profile Page';
	const getMetaDescription = () =>
		'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
	const getCanonicalUrl = () => `${getBaseUrl()}/booking`;
	const isNoIndex = () => true;

	// Redirect removed tabs (booking/credits) on server side
	if (profileTypePage === 'booking' || profileTypePage === 'credits') {
		if (ctx.res) {
			ctx.res.writeHead(302, {
				Location: '/',
				'Cache-Control': 'private, no-cache, no-store, must-revalidate',
				Pragma: 'no-cache',
				Expires: '0',
			});
			ctx.res.end();
		}
		return {
			location,
			params: query,
			helmetFunctions: {
				title: getTitle(),
				canonicalUrl: getCanonicalUrl(),
				metaDescription: getMetaDescription(),
				isNoIndex: isNoIndex(),
				currentUrl,
			},
		};
	}

	await store.dispatch(changePage(PAGE_TYPE.ACCOUNT));
	if (PlatformUtils.isDesktop()) {
		await store.dispatch(fetchOrderList());
		await store.dispatch(fetchUserDetails({ req, cookies: cookies }));
	}

	return {
		location,
		params: query,
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getCanonicalUrl(),
			metaDescription: getMetaDescription(),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

export default ProfileTypePageElements;
