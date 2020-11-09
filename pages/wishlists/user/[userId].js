/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import UserWishList from 'Containers/desktop/userWishlistPage';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
/* Redux Store/Thunks */
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';
import { fetchUserWishlists } from 'Thunks/wishlist';
import { wishlistStore } from 'Reducers/wishlist';
import { userStore } from 'Reducers/user';
import { productList } from 'Reducers/productList';
import { productStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';
/* Constants */
import { PAGE_TYPE } from 'Constants/constants';

const UserWishListPage = props => {
	return PlatformUtils.isDesktop() ? <UserWishList {...props} /> : null;
};

UserWishListPage.getInitialProps = async ({ store, req, query }) => {
	const { userId } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const getTitle = () => 'Wishlists';
	const getCanonicalUrl = ({ params }) => `/wishlists/user/${params.userId}`;
	const isNoIndex = () => true;

	injectReducers(store, reducers);

	if (PlatformUtils.isDesktop()) {
		await store.dispatch(fetchCities());
		await store.dispatch(changePage(PAGE_TYPE.USER_WISHLIST));
		await store.dispatch(fetchUserWishlists(userId));
	}
	return {
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getCanonicalUrl({ params: query }),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
		params: query,
	};
};

const reducers = {
	wishlistStore,
	userStore,
	productList,
	productStore,
};

export default withReducers(UserWishListPage, reducers);
