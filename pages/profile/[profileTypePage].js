/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import cookie from 'nookies';
import { fromJS } from 'immutable';
/* Components/Containers */
import ProfilePageDesktop from 'Containers/desktop/profilePage';
import ProfileBookingPage from 'Containers/mobile/bookingsPage';
import ProfileCreditsPage from 'Components/common/creditsSection';
/* Constants */
import { PAGE_TYPE, PROFILE_PAGE_TAB } from 'Constants/constants';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
/* Redux Store/Thunks */
import { fetchUserDetails } from 'Thunks/user';
import { fetchOrderList } from 'Thunks/order';
import { changePage } from 'Actions/page';
import { userStore } from 'Reducers/user';
import { orderDetails, orderList } from 'Reducers/order';
import { productList } from 'Reducers/productList';
import { wishlistStore } from 'Reducers/wishlist';
import { productStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';

const ProfileTypePageElements = props => {
	const { profileTypePage } = props.params;
	return PlatformUtils.isDesktop() ? (
		<ProfilePageDesktop {...props} />
	) : profileTypePage === PROFILE_PAGE_TAB.BOOKING ? (
		<ProfileBookingPage {...props} />
	) : (
		<ProfileCreditsPage {...props} />
	);
};

ProfileTypePageElements.propTypes = {
	params: PropTypes.object,
};

ProfileTypePageElements.getInitialProps = async ctx => {
	const { store, query, req, pathname, asPath } = ctx;
	const { profileTypePage } = query;
	const cookies = req ? cookie.get(ctx) : cookie.get();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	injectReducers(store, reducers);

	const getTitle = () => 'Headout: Profile Page';
	const getMetaDescription = () =>
		'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
	const getCanonicalUrl = () => `${getBaseUrl()}/booking`;
	const isNoIndex = () => true;
	await store.dispatch(fetchOrderList());
	if (PlatformUtils.isDesktop()) {
		await store.dispatch(
			fetchUserDetails({ req, cookies: fromJS(cookies) }),
		);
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

const reducers = {
	userStore,
	orderList,
	orderDetails,
	productStore,
	productList,
	wishlistStore,
};

export default withReducers(ProfileTypePageElements, reducers);
