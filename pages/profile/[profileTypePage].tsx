import React from 'react';
import cookie from 'nookies';

import ProfilePageDesktop from 'Containers/desktop/profilePage';
import ProfileBookingPage from 'Containers/mobile/bookingsPage';

import ProfileCreditsPage from 'Components/common/creditsSection';

import PlatformUtils from 'Utils/platformUtils';
import {
	getBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';

import { fetchOrderList } from 'Thunks/order';
import { fetchUserDetails } from 'Thunks/user';
import { changePage } from 'Actions/page';

import { PAGE_TYPE, PROFILE_PAGE_TAB } from 'Constants/constants';

type Props = {
	params?: any;
};

const ProfileTypePageElements = (props: Props) => {
	const { profileTypePage } = props.params;
	return PlatformUtils.isDesktop() ? (
		<ProfilePageDesktop {...props} />
	) : profileTypePage === PROFILE_PAGE_TAB.BOOKING ? (
		<ProfileBookingPage {...props} />
	) : (
		<ProfileCreditsPage {...props} />
	);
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
	await store.dispatch(changePage(PAGE_TYPE.ACCOUNT));
	if (PlatformUtils.isDesktop()) {
		await store.dispatch(fetchOrderList());
		// @ts-expect-error TS(2345): Argument of type '{ req: any; cookies: { [key: str... Remove this comment to see the full error message
		await store.dispatch(fetchUserDetails({ req, cookies: cookies }));
	} else {
		if (profileTypePage === PROFILE_PAGE_TAB.BOOKING) {
			await store.dispatch(changePage(PAGE_TYPE.ORDER_STATUS));
		}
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
